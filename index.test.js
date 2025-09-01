const request = require('supertest')
const app = require('./index')
const mongoose = require('mongoose')
const {MongoMemoryServer} = require('mongodb-memory-server')
const Todo = require('./models/ToDo')

let mongoServer;

beforeAll(async() => {
    mongoServer = await MongoMemoryServer.create()
    const uri = mongoServer.getUri();
    await mongoose.connect(uri)
})

beforeEach(async() => {
    await Todo.deleteMany({})
})

afterAll(async() => {
    await mongoose.disconnect();
    await mongoServer.stop()
})


describe('GET /api/todo', () => {
    // test('should return a json object')
    test('should return json array of all tasks', async() => {
        await Todo.create([
            {
                title: "task1",
                description: "falan filan",
                completed: true
            },
            {
                title: "task2",
                description: "falan filan2",
                completed: false
            }
        ])
        const res = await request(app).get('/api/todo')

        expect(res.statusCode).toBe(200)
        expect(Array.isArray(res.body)).toBe(true)
        expect(res.body.length).toBe(2)
        res.body.forEach(task => {
            expect(task).toEqual(
                expect.objectContaining({
                    title: expect.any(String),
                    description: expect.any(String),
                    completed: expect.any(Boolean)
                })
            )
        })
    })

} )

describe('POST /api/todo',() => {
    test('should return json task which is added',async() => {
        const body =
            {
                title: "ahmet",
                description: "açıklama",
                completed: false
            }

        const res = await request(app)
                        .post('/api/todo')
                        .send(body)

        expect(res.body).toHaveProperty('title',"ahmet")
    })
})


describe('GET /api/todo/:id',() => {
    test('it should return 404 and error message if there is no task with its id number',async() => {
        const id = new mongoose.Types.ObjectId();

        const res = await request(app).get('/api/todo/'+id)

        expect(res.statusCode).toBe(404)
        expect(res.body).toHaveProperty('error','task not found')
    })
    test('if id number is not write as acceptable format',async() => {
        const res = await request(app).get('/api/todo/asf')

        expect(res.statusCode).toBe(500)
        expect(res.body).toHaveProperty('error','internal server error')
    })
    test('if there is a task with its id number',async() => {

        const newTask = await Todo.create({
            title: "newTask",
            description: "açıklama",
            completed: false
        })

        const res = await request(app).get('/api/todo/'+ newTask._id);

        expect(res.statusCode).toBe(200)
        expect(res.body).toHaveProperty('title','newTask')

    })
})

describe('PUT /api/todo/:id',() => {
    test('should return 200 status code when you updated the task name', async() => {
        const task = await Todo.create({
            title: "old title",
            description: "açıklama",
            completed: false
        })

        const res = await request(app)
                    .put('/api/todo/'+task._id)
                    .send({title: "new title"})

        expect(res.statusCode).toBe(200)
        expect(res.body).toHaveProperty("message", "task changed")
    })

    test('should return 404 because not founding the id',async() => {
        const taskId = new mongoose.Types.ObjectId();

        const res = await request(app).put("/api/todo/"+ taskId).send({title: "cava"})

        expect(res.statusCode).toBe(404)
        expect(res.body).toHaveProperty('error', "task not found")
    })

    test('should return 500 because not founding the id',async() => {
        const res = await request(app).put("/api/todo/asd").send({title: "cava"})

        expect(res.statusCode).toBe(500)
        expect(res.body).toHaveProperty('error', "internal server error")
    })

    
})

describe('DELETE /api/todo/:id',() => {
    test('should return 200 and task as json', async() => {
        
        const task = await Todo.create({
            title: "old title",
            description: "açıklama",
            completed: false
        })
            
        const res = await request(app)
                            .delete('/api/todo/'+task._id)


        expect(res.statusCode).toBe(200)
        expect(res.body).toHaveProperty("message", "todo deleted")

        const found= await Todo.findById(task._id)
        expect(found).toBeNull();
    })
    
})

