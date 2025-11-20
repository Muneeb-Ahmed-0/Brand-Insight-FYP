# Ultra simple API with no external dependencies
from http.server import HTTPServer, BaseHTTPRequestHandler
import json
from urllib.parse import urlparse, parse_qs
import datetime

print("🚀 Starting Ultra Simple BrandWatch Admin API...")

# In-memory database
users_db = {
    1: {
        "id": 1,
        "email": "admin@brandwatch.com",
        "username": "admin",
        "full_name": "System Administrator",
        "password": "admin123",  # In real app, hash this
        "is_active": True,
        "is_admin": True,
        "phone": "",
        "company": "BrandWatch",
        "position": "Administrator",
        "subscription_plan": "enterprise",
        "subscription_status": "active",
        "created_at": "2024-01-01T00:00:00",
        "updated_at": None,
        "last_login": None
    }
}
user_id_counter = 2

class SimpleAPIHandler(BaseHTTPRequestHandler):
    def do_OPTIONS(self):
        self.send_response(200)
        self.send_cors_headers()
        self.end_headers()
    
    def send_cors_headers(self):
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type, Authorization')
        self.send_header('Content-Type', 'application/json')
    
    def do_GET(self):
        parsed_path = urlparse(self.path)
        path = parsed_path.path
        
        if path == '/':
            self.send_json_response(200, {
                "message": "BrandWatch Admin API",
                "status": "running",
                "version": "1.0.0",
                "users_count": len(users_db)
            })
        
        elif path == '/health':
            self.send_json_response(200, {"status": "healthy"})
        
        elif path == '/users/':
            # Get query parameters
            query_params = parse_qs(parsed_path.query)
            skip = int(query_params.get('skip', [0])[0])
            limit = int(query_params.get('limit', [100])[0])
            search = query_params.get('search', [None])[0]
            
            users_list = list(users_db.values())
            
            # Apply search filter
            if search:
                search_lower = search.lower()
                users_list = [
                    u for u in users_list
                    if (search_lower in u["email"].lower() or 
                        search_lower in u["username"].lower() or 
                        search_lower in u["full_name"].lower() or 
                        (u["company"] and search_lower in u["company"].lower()))
                ]
            
            total = len(users_list)
            users_paginated = users_list[skip:skip + limit]
            
            self.send_json_response(200, {
                "users": users_paginated,
                "total": total,
                "page": skip // limit + 1,
                "size": limit
            })
        
        else:
            self.send_json_response(404, {"error": "Not found"})
    
    def do_POST(self):
        parsed_path = urlparse(self.path)
        path = parsed_path.path
        
        if path == '/auth/login':
            content_length = int(self.headers['Content-Length'])
            post_data = self.rfile.read(content_length)
            query_params = parse_qs(post_data.decode())
            
            username = query_params.get('username', [None])[0]
            password = query_params.get('password', [None])[0]
            
            user = next((u for u in users_db.values() if u["username"] == username and u["password"] == password), None)
            if user:
                self.send_json_response(200, {
                    "access_token": "simple-token-for-demo",
                    "token_type": "bearer"
                })
            else:
                self.send_json_response(401, {"error": "Incorrect username or password"})
        
        elif path == '/users/':
            global user_id_counter
            
            content_length = int(self.headers['Content-Length'])
            post_data = self.rfile.read(content_length)
            user_data = json.loads(post_data.decode())
            
            # Check if user already exists
            existing_user = next((u for u in users_db.values() if u["username"] == user_data.get("username") or u["email"] == user_data.get("email")), None)
            if existing_user:
                self.send_json_response(400, {"error": "Email or username already registered"})
                return
            
            # Create new user
            user_id = user_id_counter
            user_id_counter += 1
            
            user = {
                "id": user_id,
                "email": user_data.get("email"),
                "username": user_data.get("username"),
                "full_name": user_data.get("full_name"),
                "password": user_data.get("password", "password123"),
                "is_active": user_data.get("is_active", True),
                "is_admin": user_data.get("is_admin", False),
                "phone": user_data.get("phone", ""),
                "company": user_data.get("company", ""),
                "position": user_data.get("position", ""),
                "subscription_plan": user_data.get("subscription_plan", "free"),
                "subscription_status": user_data.get("subscription_status", "active"),
                "created_at": datetime.datetime.now().isoformat(),
                "updated_at": None,
                "last_login": None
            }
            
            users_db[user_id] = user
            self.send_json_response(200, user)
        
        else:
            self.send_json_response(404, {"error": "Not found"})
    
    def do_PUT(self):
        parsed_path = urlparse(self.path)
        path = parsed_path.path
        
        if path.startswith('/users/'):
            user_id = int(path.split('/')[-1])
            
            if user_id not in users_db:
                self.send_json_response(404, {"error": "User not found"})
                return
            
            content_length = int(self.headers['Content-Length'])
            post_data = self.rfile.read(content_length)
            user_data = json.loads(post_data.decode())
            
            # Update user
            user = users_db[user_id]
            for field, value in user_data.items():
                if field in user and field != 'id':
                    user[field] = value
            
            user["updated_at"] = datetime.datetime.now().isoformat()
            self.send_json_response(200, user)
        
        else:
            self.send_json_response(404, {"error": "Not found"})
    
    def do_DELETE(self):
        parsed_path = urlparse(self.path)
        path = parsed_path.path
        
        if path.startswith('/users/'):
            user_id = int(path.split('/')[-1])
            
            if user_id not in users_db:
                self.send_json_response(404, {"error": "User not found"})
                return
            
            # Don't allow deleting the admin user
            if users_db[user_id]["username"] == "admin":
                self.send_json_response(400, {"error": "Cannot delete admin user"})
                return
            
            del users_db[user_id]
            self.send_json_response(200, {"message": "User deleted successfully"})
        
        else:
            self.send_json_response(404, {"error": "Not found"})
    
    def send_json_response(self, status_code, data):
        self.send_response(status_code)
        self.send_cors_headers()
        self.end_headers()
        self.wfile.write(json.dumps(data).encode())

def run_server():
    server_address = ('', 8000)
    httpd = HTTPServer(server_address, SimpleAPIHandler)
    print('📍 Server running at http://localhost:8000')
    print('👤 Default admin: admin / admin123')
    print('📚 Available endpoints:')
    print('   GET  /              - API info')
    print('   GET  /health        - Health check')
    print('   GET  /users/        - List users')
    print('   POST /auth/login    - Login')
    print('   POST /users/        - Create user')
    print('   PUT  /users/{id}    - Update user')
    print('   DELETE /users/{id}  - Delete user')
    print('=' * 50)
    httpd.serve_forever()

if __name__ == '__main__':
    run_server()