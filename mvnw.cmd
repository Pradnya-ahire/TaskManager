@echo off
setlocal
set MAVEN_PROJECTBASEDIR=%~dp0

if exist "%MAVEN_PROJECTBASEDIR%\mvnw" (
  goto :end
)

REM Minimal wrapper to run Maven if installed.
"mvn" %*
:end
endlocal

