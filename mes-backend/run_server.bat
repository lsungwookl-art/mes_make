@echo off
echo ====================================================
echo   MES 백엔드 통합 복구 및 시작 스크립트 (포트 3310)
echo ====================================================

cd /d "%~dp0"

echo 1. 기존 자바 프로세스 종료 중...
taskkill /F /IM java.exe 2>nul

echo 2. 코드 새롭게 빌드 중 (1분 정도 소요)...
call mvnw.cmd clean package -DskipTests

if %ERRORLEVEL% NEQ 0 (
    echo [오류] 빌드에 실패했습니다. 자바 설정을 확인해주세요.
    pause
    exit /b %ERRORLEVEL%
)

echo 3. 서버 실행 중...
java -jar target/mes-backend-0.0.1-SNAPSHOT.jar --spring.datasource.url="jdbc:mysql://localhost:3310/mes_db?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=Asia/Seoul&characterEncoding=UTF-8"

pause