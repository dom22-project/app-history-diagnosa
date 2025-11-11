import os

class Config:
    SECRET_KEY = os.environ.get('SECRET_KEY') or 'medical-history-secret-key'
    DEBUG = True

class ProductionConfig(Config):
    DEBUG = False

class DevelopmentConfig(Config):
    DEBUG = True