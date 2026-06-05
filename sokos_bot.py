import os
import time
import logging
from datetime import datetime, timedelta
from requests.adapters import HTTPAdapter
from urllib3.util.retry import Retry

# Load configuration from environment variables or a config file
API_KEY = os.getenv('SOKOS_API_KEY')
BASE_URL = 'https://api.sokos.com'
TIMEOUT = 10  # seconds
RETRY_DELAY = 5  # seconds
MAX_RETRIES = 3

# Set up logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')

def create_session():
    session = requests.Session()
    retries = Retry(total=MAX_RETRIES, backoff_factor=1, status_forcelist=[500, 502, 503, 504])
    session.mount('http://', HTTPAdapter(max_retries=retries))
    session.mount('https://', HTTPAdapter(max_retries=retries))
    return session

def make_request(url, method='GET', params=None, data=None):
    session = create_session()
    headers = {
        'Authorization': f'Bearer {API_KEY}',
        'Content-Type': 'application/json'
    }
    
    try:
        response = session.request(method, url, headers=headers, params=params, json=data, timeout=TIMEOUT)
        response.raise_for_status()
        return response.json()
    except requests.exceptions.RequestException as e:
        logging.error(f"Request failed: {e}")
        if response and response.status_code in [500, 502, 503, 504]:
            time.sleep(RETRY_DELAY)
            return make_request(url, method, params, data)  # Retry the request
        raise

def get_product_info(product_id):
    url = f"{BASE_URL}/products/{product_id}"
    try:
        response_data = make_request(url)
        logging.info(f"Product info retrieved successfully: {response_data}")
        return response_data
    except requests.exceptions.RequestException as e:
        logging.error(f"Failed to retrieve product info for ID {product_id}: {e}")
        return None

def main():
    product_ids = [123, 456, 789]  # Example product IDs
    for product_id in product_ids:
        product_info = get_product_info(product_id)
        if product_info:
            print(f"Product ID: {product_id}, Name: {product_info['name']}, Price: {product_info['price']}")

if __name__ == '__main__':
    main()
