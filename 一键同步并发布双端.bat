@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo ============================================================
echo   跨学科认知星图 · 一键同步 Excel 并发布 GitHub + Gitee 双端
echo ============================================================
echo.
echo [1/4] 正在运行 Excel 与离线网页双向同步...
python "%~dp0同步更新.py"
if errorlevel 1 (
  echo.
  echo [失败] 同步脚本执行出错，请确认已关闭 Excel 文件后重试。
  pause
  exit /b 1
)
echo.
echo [2/4] 正在检查 Git 变更并生成提交...
git add -A
git diff --cached --quiet
if errorlevel 1 (
  for /f %%i in ('powershell -NoProfile -Command "Get-Date -Format yyyy-MM-dd_HH:mm"') do set STAMP=%%i
  git commit -m "chore: sync cognitive atlas updates (%STAMP%)"
) else (
  echo 没有新的代码或数据变更需要提交，直接校验双端推送...
)
echo.
echo [3/4] 正在推送至 GitHub (origin/main，自动触发 Pages 发布)...
git push origin main
if errorlevel 1 (
  echo [警告] GitHub 推送失败，请检查网络连接。
)
echo.
echo [4/4] 正在同步推送至 Gitee 镜像 (gitee/main)...
git push gitee main
if errorlevel 1 (
  echo [警告] Gitee 推送失败，请检查 SSH 或网络连接。
)
echo.
echo ============================================================
echo   双端同步与发布流程结束！
echo   GitHub Pages: https://lucky-bqr.github.io/interdisciplinary-cognitive-atlas/
echo   Gitee 镜像:   https://gitee.com/Lucky-BQR/interdisciplinary-cognitive-atlas
echo ============================================================
pause
