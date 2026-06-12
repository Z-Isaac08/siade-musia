import time
import traceback
import logging
from fastapi import Request, HTTPException, status
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.responses import Response
from server.db.database import SessionLocal
from server.models.models import AuditLog
from server.core.config import settings


class ProcessTimeMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        start_time = time.time()
        response = await call_next(request)
        process_time = time.time() - start_time
        response.headers["X-Process-Time"] = str(process_time)
        return response


class AuditMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        # We only log state-changing operations or specific paths for performance
        # Alternatively, we could log everything and filter later
        response = await call_next(request)

        # Paths to exclude from logging (e.g., health checks, static docs)
        excluded_paths = ["/", "/health", "/docs", "/openapi.json", "/redoc"]
        if request.url.path in excluded_paths:
            return response

        # Logic to log the request
        # Note: We use a separate session for logging to avoid interfering with the main request session
        db = SessionLocal()
        try:
            # We don't have the user yet (it's resolved in dependencies later)
            # So we log by IP/User-Agent unless we want to parse the JWT here (expensive)
            # For now, we log the basics. Specific audit logs are handled in endpoints for User attribution.
            # Get client IP safely (request.client can be None)
            client_ip = request.client.host if request.client else "unknown"
            db_log = AuditLog(
                user_id=1,  # Default system user or placeholder if not authenticated
                action=f"{request.method} {request.url.path}",
                description=f"IP: {client_ip} | Status: {response.status_code}",
                target_id=None,
            )
            db.add(db_log)
            db.commit()
        except Exception:
            pass  # Never let logging break the main request
        finally:
            db.close()

        return response


class CSRFMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        # Only check state-changing methods
        if request.method in ["POST", "PUT", "DELETE", "PATCH"]:
            # EXCLUSION: Skip CSRF for refresh (used to bootstrap token/CSRF session)
            if "/auth/refresh" in request.url.path:
                return await call_next(request)

            # Check if the refresh cookie is present (meaning a session exists)
            if settings.REFRESH_COOKIE_NAME in request.cookies:
                csrf_token_cookie = request.cookies.get(settings.CSRF_COOKIE_NAME)
                csrf_token_header = request.headers.get("X-CSRF-Token")

                if not csrf_token_header or csrf_token_header != csrf_token_cookie:
                    return Response(
                        content='{"detail": "CSRF token mismatch or missing"}',
                        status_code=status.HTTP_403_FORBIDDEN,
                        media_type="application/json",
                    )

        return await call_next(request)


class GlobalExceptionMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        try:
            return await call_next(request)
        except Exception as e:
            # 🚨 EXCEPTION TRACEBACK (Visible in Terminal)
            import traceback

            print("\n" + "!" * 60)
            print("AUTOMATIC ERROR CATCH (GlobalExceptionMiddleware)")
            print(f"URL: {request.method} {request.url.path}")
            print("-" * 60)
            print(traceback.format_exc())
            print("!" * 60 + "\n")

            # Return a clean JSON for the client
            return Response(
                content='{"detail": "Internal Server Error"}',
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                media_type="application/json",
            )
