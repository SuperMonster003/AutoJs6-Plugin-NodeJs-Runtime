# camera-frames

通过 3-Prism Camera 插件 (1.0.0 或以上, 宿主 6.8.1 构建 6641 或以上) 做连续帧分析与拍照.
项目只声明 camera 桥能力: 门面在每帧回调返回后用 camera.recycle 回收帧的图片句柄, 照片句柄
由脚本自己用 camera.recycle 回收, 都不需要 image 能力.

脚本先检查插件是否可用并申请相机权限 (首次运行时插件会弹出授权对话框, 需要 AutoJs6 在
前台), 然后以 640x480 打开后置相机, 分析 10 秒, 统计帧数, 帧率与丢帧 (回调慢于出帧时,
新帧替换旧帧并计入 dropped), 停止分析后拍一张照片, 关闭会话. 修改 main.cjs 开头的 SECONDS
与 RESOLUTION 可以改变时长与分辨率 (例如 1280x720).

The sample pulls camera frames for 10 seconds at 640x480 through the 3-Prism Camera plugin, prints
the frame count, fps and dropped frames, takes one picture, recycles it with camera.recycle and closes
the session. Only the camera capability is declared: frames and pictures need no image capability.
The camera permission dialog of the plugin is confirmed by hand on first use.
