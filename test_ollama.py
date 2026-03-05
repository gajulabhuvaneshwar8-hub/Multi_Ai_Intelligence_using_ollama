import requests
url='http://localhost:11434/api/generate'
payload={'model':'llama3','prompt':'Hello','stream':False}
resp=requests.post(url,json=payload)
print('status',resp.status_code)
print(resp.text)
