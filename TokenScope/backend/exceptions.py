class TokenScopeError(Exception):
    def __init__(self, message: str, status_code: int = 500):
        self.message = message
        self.status_code = status_code
        super().__init__(self.message)


class ModelLoadError(TokenScopeError):
    def __init__(self, message: str = "Failed to load model"):
        super().__init__(message=message, status_code=503)


class APIKeyMissing(TokenScopeError):
    def __init__(self, message: str = "Required API key is not configured"):
        super().__init__(message=message, status_code=400)


class InputTooLong(TokenScopeError):
    def __init__(self, message: str = "Input text exceeds maximum length"):
        super().__init__(message=message, status_code=400)
