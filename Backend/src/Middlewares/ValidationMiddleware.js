import ServerError from '../Utils/Error.Utils.js'

/*
    validateBody(fields)
    ─────────────────────────────────────────────────────────────────────────
    Factory that returns an Express middleware.
    It checks that every field listed in `fields` is present and non-empty
    in req.body. If any field is missing, it short-circuits the request with
    a 400 Bad Request before the controller runs.

    Usage:
        router.post('/register', validateBody(['username', 'email', 'password']), handler)

    Custom rules:
        Each entry can be either a plain string (required, non-empty) or an
        object with extra options:
            { field: 'email',    type: 'email'   }   – also validates email format
            { field: 'password', minLength: 6    }   – also checks minimum length
            { field: 'role',     enum: ['Owner', 'Admin', 'User'] } – whitelist check
*/

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function validateBody(fields = []) {
    return function validationMiddleware(request, _response, next) {
        const errors = []

        for (const rule of fields) {
            const isString = typeof rule === 'string'
            const field    = isString ? rule : rule.field
            const value    = request.body?.[field]

            // ── Presence & non-empty ─────────────────────────────────────
            const isEmpty =
                value === undefined ||
                value === null ||
                (typeof value === 'string' && value.trim() === '')

            if (isEmpty) {
                errors.push(`'${field}' is required.`)
                continue // skip further checks for this field
            }

            if (isString) continue // no extra rules

            // ── Email format ─────────────────────────────────────────────
            if (rule.type === 'email' && !EMAIL_REGEX.test(String(value))) {
                errors.push(`'${field}' must be a valid email address.`)
            }

            // ── Minimum length ───────────────────────────────────────────
            if (rule.minLength !== undefined && String(value).length < rule.minLength) {
                errors.push(`'${field}' must be at least ${rule.minLength} characters long.`)
            }

            // ── Enum whitelist ───────────────────────────────────────────
            if (Array.isArray(rule.enum) && !rule.enum.includes(value)) {
                errors.push(`'${field}' must be one of: ${rule.enum.join(', ')}.`)
            }
        }

        if (errors.length > 0) {
            return next(new ServerError(errors.join(' '), 400))
        }

        next()
    }
}

/*
    validateQuery(params)
    ─────────────────────────────────────────────────────────────────────────
    Same as validateBody but inspects req.query (query-string parameters).
    Accepts plain strings only (presence check).

    Usage:
        router.get('/verify-email', validateQuery(['verification_token']), handler)
*/
export function validateQuery(params = []) {
    return function queryValidationMiddleware(request, _response, next) {
        const errors = []

        for (const param of params) {
            const value = request.query?.[param]
            const isEmpty =
                value === undefined ||
                value === null ||
                (typeof value === 'string' && value.trim() === '')

            if (isEmpty) {
                errors.push(`Query parameter '${param}' is required.`)
            }
        }

        if (errors.length > 0) {
            return next(new ServerError(errors.join(' '), 400))
        }

        next()
    }
}
