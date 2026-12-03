#!/usr/bin/env python3
"""Pack the jniLibs libnode.so files into the gzip assets listed in app/libnode.lock.json.

The assets belong in the GitHub Release named by the lock's releaseTag. The Gradle task
:app:prepareNodeLibraries downloads an asset, checks assetSize and assetSha256, decompresses it
and checks size and sha256 before it puts libnode.so in place.

The gzip header carries no file name and a zero timestamp, so packing the same library with the
same zlib version gives the same bytes. Upload the files this script wrote and checked, not files
compressed by another tool. --check verifies existing assets without writing anything.
"""
import argparse
import gzip
import hashlib
import json
from pathlib import Path
import shutil
import sys
import zlib

ROOT = Path(__file__).resolve().parents[3]
CHUNK = 1 << 20


def sha256_of(stream):
    digest = hashlib.sha256()
    size = 0
    for chunk in iter(lambda: stream.read(CHUNK), b''):
        digest.update(chunk)
        size += len(chunk)
    return size, digest.hexdigest()


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument('--lock', type=Path, default=ROOT / 'app' / 'libnode.lock.json')
    parser.add_argument('--output-dir', type=Path, help='default: app/releases/<releaseTag>')
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument('--check', action='store_true', help='verify existing assets against the lock')
    mode.add_argument('--write-lock', action='store_true', help='record assetSize and assetSha256 of the packed files')
    args = parser.parse_args()

    lock = json.loads(args.lock.read_text(encoding='utf-8'))
    output = args.output_dir or ROOT / 'app' / 'releases' / lock['releaseTag']
    failures = []
    print(f'zlib {zlib.ZLIB_RUNTIME_VERSION}, output {output}')
    for index, library in enumerate(lock['libraries']):
        abi = library['abi']
        asset = output / library['asset']
        if not args.check:
            source = ROOT / library['path']
            with source.open('rb') as stream:
                if sha256_of(stream) != (library['size'], library['sha256']):
                    failures.append(f'{abi}: {source} does not match size / sha256 in the lock')
                    continue
            output.mkdir(parents=True, exist_ok=True)
            partial = asset.with_name(asset.name + '.partial')
            with source.open('rb') as stream, partial.open('wb') as raw:
                with gzip.GzipFile(filename='', mode='wb', compresslevel=9, fileobj=raw, mtime=0) as packed:
                    shutil.copyfileobj(stream, packed, CHUNK)
            partial.replace(asset)
        if not asset.is_file():
            failures.append(f'{abi}: {asset} is missing')
            continue
        with asset.open('rb') as stream:
            asset_size, asset_sha256 = sha256_of(stream)
        with gzip.open(asset, 'rb') as stream:
            if sha256_of(stream) != (library['size'], library['sha256']):
                failures.append(f'{abi}: {asset.name} does not decompress to the libnode.so in the lock')
                continue
        print(f'{asset.name}\t{asset_size}\t{asset_sha256}')
        if args.write_lock:
            entry = {key: library[key] for key in ('abi', 'path', 'size', 'sha256', 'asset')}
            entry.update(assetSize=asset_size, assetSha256=asset_sha256)
            entry.update((key, value) for key, value in library.items() if key not in entry)
            lock['libraries'][index] = entry
        elif (library.get('assetSize'), library.get('assetSha256')) != (asset_size, asset_sha256):
            failures.append(f'{abi}: the lock records {library.get("assetSize")} bytes, '
                            f'SHA-256 {library.get("assetSha256")} for {asset.name}')
    if failures:
        print('\n'.join(failures), file=sys.stderr)
        return 1
    if args.write_lock:
        args.lock.write_text(json.dumps(lock, indent=2, ensure_ascii=False) + '\n', encoding='utf-8', newline='\n')
        print(f'updated {args.lock}')
    return 0


if __name__ == '__main__':
    sys.exit(main())
