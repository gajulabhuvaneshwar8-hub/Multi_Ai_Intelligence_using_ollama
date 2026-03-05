import logging


def setup_logger(app=None):
    fmt = '%(asctime)s %(levelname)s %(message)s'
    logging.basicConfig(level=logging.INFO, format=fmt)
    if app:
        app.logger.handlers = logging.getLogger().handlers
