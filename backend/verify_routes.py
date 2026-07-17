from app.main import app
print("OK - All routes loaded successfully")
for route in app.router.routes:
    if hasattr(route, 'routes'):
        for sub_route in route.routes:
            if hasattr(sub_route, 'path'):
                methods = getattr(sub_route, 'methods', set())
                print(f"  {methods} {sub_route.path}")
    elif hasattr(route, 'path'):
        methods = getattr(route, 'methods', set())
        print(f"  {methods} {route.path}")
