from fastapi import FastAPI 

app = FastAPI()

favourites: dict[str, dict] = {}

# GET - get favourites (read)
@app.get('/api/favourites')
def list_favourites():
    return list(favourites.values())

# PUT - add/replace favourite (write)
@app.put('/api/favourites/{recipe_id}', status_code=204)
def put_favourite(recipe_id: str, recipe: dict):
    favourites[recipe_id] = recipe 

# DELETE - remove favourite (write)
@app.delete('/api/favourites/{recipe_id}', status_code=204)
def delete_favourite(recipe_id: str):
    favourites.pop(recipe_id, None)
