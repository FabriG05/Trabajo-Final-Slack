import express from 'express'
import { login, register, verifyEmail, resendVerificationEmail, forgotPassword, resetPassword } from '../Controllers/AuthControllers.js'
import { authRateLimiter } from '../Middlewares/RateLimitMiddleware.js'
import { validateBody, validateQuery } from '../Middlewares/ValidationMiddleware.js'

const auth_router = express.Router()


auth_router.post('/register',
    authRateLimiter,
    validateBody([
        { field: 'username', minLength: 2 },
        { field: 'email',    type: 'email' },
        { field: 'password', minLength: 6 }
    ]),
    register
)

auth_router.post('/login',
    authRateLimiter,
    validateBody([
        { field: 'email',    type: 'email' },
        'password'
    ]),
    login
)

auth_router.get('/verify-email',
    validateQuery(['verification_token']),
    verifyEmail
) // The token travels through the querystring from the frontend: /api/auth/verify-email?verification_token=...

auth_router.get('/verify-email/:email/resend', authRateLimiter, resendVerificationEmail) // Re-creates the token and re-sends the verification email: /api/auth/verify-email/someone@test.com/resend

auth_router.post('/forgot-password',
    authRateLimiter,
    validateBody([{ field: 'email', type: 'email' }]),
    forgotPassword
) // Sends the reset email when the account exists

auth_router.post('/reset-password',
    authRateLimiter,
    validateBody(['reset_password_token', { field: 'password', minLength: 6 }]),
    resetPassword
) // The token and the new password travel in the body


export default auth_router
