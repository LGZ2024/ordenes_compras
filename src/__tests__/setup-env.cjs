require('dotenv').config()
process.env.NODE_ENV = 'test'
process.env.SECRET_JWT_KEY = 'test-secret-only-for-jest-and-long-enough'
