on run
  try
    set resourcesPath to (POSIX path of (path to me)) & "/Contents/Resources/"
    set appPath to "/Applications/DeepSeek Harness.app"
    try
      do shell script "test -x " & quoted form of (appPath & "/Contents/Resources/runtime/cli/bin/dsh")
    on error
      set homeApp to (POSIX path of (path to home folder)) & "Applications/DeepSeek Harness.app"
      try
        do shell script "test -x " & quoted form of (homeApp & "/Contents/Resources/runtime/cli/bin/dsh")
        set appPath to homeApp
      on error
        set choice to button returned of (display dialog "没有在常用目录找到 DeepSeek Harness。可以从 DeepSeek 官网下载安装桌面版，或选择一个已有的应用。" buttons {"取消", "选择应用", "安装官方桌面版"} default button "安装官方桌面版" cancel button "取消" with title "安装 deepOperation")
        if choice is "安装官方桌面版" then
          set progress description to "正在下载安装官方 DeepSeek Harness…"
          do shell script "/bin/sh " & quoted form of (resourcesPath & "get-harness.sh")
          set progress description to ""
          set appPath to homeApp
        else
          set appPath to POSIX path of (choose file with prompt "选择 DeepSeek Harness.app" of type {"com.apple.application-bundle"})
        end if
      end try
    end try
    set profileCheck to "test -f \"${DSH_HOME:-$HOME/.dsh}/profiles/desktop/package.json\""
    try
      do shell script profileCheck
    on error
      display dialog "首次安装需要由 DeepSeek Harness 创建桌面配置。安装器会打开 Harness；请完成首次启动，然后按 ⌘Q 退出。" buttons {"取消", "打开 Harness"} default button "打开 Harness" cancel button "取消" with title "安装 deepOperation"
      do shell script "/usr/bin/open " & quoted form of appPath
      display dialog "完成 Harness 首次启动后，完全退出应用并点击“继续”。" buttons {"取消", "继续"} default button "继续" cancel button "取消" with title "安装 deepOperation"
      try
        do shell script profileCheck
      on error
        error "Harness 尚未创建桌面配置。请先完成它的首次启动，再运行安装器。"
      end try
    end try
    repeat
      try
        do shell script "/usr/bin/pgrep -f '/Contents/MacOS/[D]eepSeek Harness' >/dev/null"
        display dialog "请先在 DeepSeek Harness 中按 ⌘Q 完全退出应用，然后点击“继续”。" buttons {"取消", "继续"} default button "继续" cancel button "取消" with title "安装 deepOperation"
      on error errorMessage number errorNumber
        if errorNumber is -128 then error number -128
        exit repeat
      end try
    end repeat
    display dialog "安装器将准备插件、浏览器、视频画布和媒体工具。首次安装需要联网，请预留 3 GB 磁盘空间。" buttons {"取消", "开始安装"} default button "开始安装" cancel button "取消" with title "安装 deepOperation"
    set progress description to "正在安装 deepOperation…"
    set progress additional description to "请不要关闭安装器。"
    set progress total steps to 0
    -- The worker writes a completion marker after the installer itself exits.
    -- Redirecting its output prevents inherited output pipes from holding the UI open.
    set workDir to do shell script "/usr/bin/mktemp -d " & quoted form of "/tmp/deepoperation-install.XXXXXX"
    set logPath to workDir & "/install.log"
    set statusPath to workDir & "/status"
    set workerCommand to quoted form of (resourcesPath & "install.sh") & " " & quoted form of appPath & " > " & quoted form of logPath & " 2>&1; result=$?; printf '%s\\n' \"$result\" > " & quoted form of (statusPath & ".tmp") & "; /bin/mv " & quoted form of (statusPath & ".tmp") & " " & quoted form of statusPath
    set workerPID to do shell script "/bin/sh -c " & quoted form of workerCommand & " </dev/null >/dev/null 2>&1 & echo $!"
    repeat
      set state to do shell script "if [ -f " & quoted form of statusPath & " ]; then /bin/cat " & quoted form of statusPath & "; elif /bin/kill -0 " & quoted form of workerPID & " 2>/dev/null; then printf running; elif [ -f " & quoted form of statusPath & " ]; then /bin/cat " & quoted form of statusPath & "; else printf stopped; fi"
      if state is not "running" then exit repeat
      delay 0.5
    end repeat
    set progress description to ""
    set progress additional description to ""
    set progress total steps to 0
    if state is not "0" then
      set details to do shell script "/usr/bin/tail -30 " & quoted form of logPath & " 2>/dev/null || true"
      if state is "stopped" then set details to "安装进程意外结束，无法确认安装结果。" & return & details
      error "安装未完成：" & return & return & details
    end if
    do shell script "/bin/rm -rf " & quoted form of workDir
    activate
    set response to display dialog "安装完成！打开 DeepSeek Harness 后，在设置中使用 deepOperation 和创作工作台。" & return & return & "安装器将在 8 秒后自动退出。" buttons {"打开 DeepSeek Harness", "完成"} default button "完成" giving up after 8 with title "安装 deepOperation"
    if gave up of response is false then
      if button returned of response is "打开 DeepSeek Harness" then do shell script "/usr/bin/open " & quoted form of appPath
    end if
  on error errorMessage number errorNumber
    set progress description to ""
    set progress additional description to ""
    set progress total steps to 0
    if errorNumber is not -128 then
      activate
      display dialog "安装器遇到问题：" & return & errorMessage buttons {"好"} default button "好" with title "安装 deepOperation" with icon stop
    end if
  end try
  quit
end run
