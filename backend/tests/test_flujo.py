def login(c, u, p):
    r = c.post("/api/v1/auth/token", data={"username": u, "password": p}); return r

def mk_user(c, name):
    assert c.post("/api/v1/auth/register", json={"username": name, "full_name": name, "email": f"{name}@x.com", "password": "Password1"}).status_code == 201

def test_auth(client):
    assert client.get("/api/v1/auth/me").status_code == 401
    r = login(client, "admin", "Admin1234!"); assert r.json() == {"message": "Login exitoso"}
    assert "access_token" in r.cookies and "access_token" not in r.text
    assert client.get("/api/v1/auth/me").json()["role"] == "admin"
    assert login(client, "admin", "mala").status_code == 401
    mk_user(client, "ana"); assert client.post("/api/v1/auth/register", json={"username": "ana", "full_name": "a", "email": "o@x.com", "password": "Password1"}).status_code == 409
    client.post("/api/v1/auth/logout"); assert client.get("/api/v1/auth/me").status_code == 401

def test_roles_y_usuarios(client):
    mk_user(client, "ana"); login(client, "ana", "Password1")
    assert client.post("/api/v1/categorias", json={"nombre": "Postres"}).status_code == 403
    client.post("/api/v1/auth/logout"); login(client, "admin", "Admin1234!")
    assert client.post("/api/v1/admin/usuarios/1/desactivar").status_code == 400
    uid = [u for u in client.get("/api/v1/admin/usuarios").json() if u["username"] == "ana"][0]["id"]
    for _ in range(2): assert client.post(f"/api/v1/admin/usuarios/{uid}/desactivar").json()["disabled"] is True
    client.post("/api/v1/auth/logout")
    r = login(client, "ana", "Password1"); assert r.status_code == 400 and r.json()["detail"] == "Cuenta de usuario desactivada"

def test_catalogo(client):
    assert len(client.get("/api/v1/categorias").json()) == 3
    p = client.get("/api/v1/productos?search=PIZZA").json(); assert p["total"] == 2
    assert client.get("/api/v1/productos?limit=101").status_code == 422
    login(client, "admin", "Admin1234!")
    assert client.post("/api/v1/categorias", json={"nombre": "Pizzas"}).status_code == 409
    assert client.delete("/api/v1/categorias/3").status_code == 204
    assert client.get("/api/v1/categorias/3").status_code == 404
    assert client.put("/api/v1/categorias/3", json={"descripcion": "x"}).status_code == 404
    assert client.post("/api/v1/categorias", json={"nombre": "Bebidas"}).status_code == 409  # nombre sigue ocupado
    assert client.post("/api/v1/productos", json={"categoria_id": 3, "nombre": "x", "precio_base": 1}).status_code == 404
    r = client.put("/api/v1/productos/1", json={"precio_base": 6000}); assert r.json()["precio_base"] == 6000 and r.json()["nombre"] == "Hamburguesa clásica"

def stock(c, pid): return c.get(f"/api/v1/productos/{pid}").json()["stock"]

def test_pedidos(client):
    mk_user(client, "ana"); mk_user(client, "beto")
    login(client, "ana", "Password1")
    body = {"items": [{"producto_id": 1, "cantidad": 2}, {"producto_id": 6, "cantidad": 1}], "forma_pago": "EFECTIVO", "direccion_entrega": "Calle 123"}
    r = client.post("/api/v1/pedidos", json=body); assert r.status_code == 201
    ped = r.json(); assert ped["total"] == 12800.0 and ped["estado"] == "PENDIENTE"
    assert stock(client, 1) == 23
    # rollback total si falla un ítem
    bad = {**body, "items": [{"producto_id": 1, "cantidad": 1}, {"producto_id": 6, "cantidad": 9999}]}
    assert client.post("/api/v1/pedidos", json=bad).status_code == 400 and stock(client, 1) == 23
    assert client.post("/api/v1/pedidos", json={**body, "items": [{"producto_id": 1, "cantidad": 1}, {"producto_id": 1, "cantidad": 1}]}).status_code == 400
    assert client.post("/api/v1/pedidos", json={**body, "items": [{"producto_id": 999, "cantidad": 1}]}).status_code == 404
    assert client.post("/api/v1/pedidos", json={**body, "direccion_entrega": "abc"}).status_code == 422
    assert client.post("/api/v1/pedidos", json={**body, "forma_pago": "TARJETA"}).status_code == 422
    assert client.get("/api/v1/pedidos/resumen").status_code == 403
    # ajeno
    client.post("/api/v1/auth/logout"); login(client, "beto", "Password1")
    assert client.get(f"/api/v1/pedidos/{ped['id']}").status_code == 403
    assert client.patch(f"/api/v1/pedidos/{ped['id']}/cancelar").status_code == 403
    assert client.get("/api/v1/pedidos").json()["total"] == 0
    # cancelar propio: restituye una sola vez
    client.post("/api/v1/auth/logout"); login(client, "ana", "Password1")
    assert client.patch(f"/api/v1/pedidos/{ped['id']}/cancelar").json()["estado"] == "CANCELADO" and stock(client, 1) == 25
    assert client.patch(f"/api/v1/pedidos/{ped['id']}/cancelar").status_code == 400 and stock(client, 1) == 25
    # admin: máquina de estados
    r2 = client.post("/api/v1/pedidos", json=body).json()
    client.post("/api/v1/auth/logout"); login(client, "admin", "Admin1234!")
    assert client.patch(f"/api/v1/pedidos/{r2['id']}/estado", json={"estado": "ENTREGADO"}).status_code == 400
    assert client.patch(f"/api/v1/pedidos/{r2['id']}/estado", json={"estado": "EN_PREPARACION"}).status_code == 200
    assert client.patch(f"/api/v1/pedidos/{r2['id']}/estado", json={"estado": "ENTREGADO"}).status_code == 200
    assert client.patch(f"/api/v1/pedidos/{r2['id']}/estado", json={"estado": "CANCELADO"}).status_code == 400
    res = client.get("/api/v1/pedidos/resumen").json()
    assert res == {"pendientes": 0, "en_preparacion": 0, "entregados": 1, "cancelados": 1, "pedidos_hoy": 2, "ingresos_entregados": 12800.0}
    assert client.get("/api/v1/pedidos").json()["total"] == 2
    # producto dado de baja: la línea conserva el snapshot
    client.delete("/api/v1/productos/1")
    assert client.get(f"/api/v1/pedidos/{r2['id']}").json()["items"][0]["nombre_producto"] == "Hamburguesa clásica"

def test_put_vacia_descripcion_y_orden(client):
    login(client, "admin", "Admin1234!")
    r = client.put("/api/v1/productos/1", json={"descripcion": None, "nombre": None})
    assert r.status_code == 200 and r.json()["descripcion"] is None and r.json()["nombre"] == "Hamburguesa clásica"
    # el primer ítem recibido que falle es el que se informa
    body = {"items": [{"producto_id": 6, "cantidad": 9999}, {"producto_id": 1, "cantidad": 9999}], "forma_pago": "EFECTIVO", "direccion_entrega": "Calle 123"}
    assert "Gaseosa" in client.post("/api/v1/pedidos", json=body).json()["detail"]
