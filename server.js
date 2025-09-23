const express = require('express');
const { MongoClient, ObjectId } = require('mongodb');
const cors = require('cors');

const app = express();
const port = 5000;

app.use(cors());
app.use(express.json());

// MongoDB Connection URL (note: use 'mongo' as the host name)
let uri = 'mongodb://mongo:27017';
uri = "mongodb+srv://gujjari8686_db_user:3WEmvVhD7OrmEw6u@todo-cluster.gknm2af.mongodb.net/?retryWrites=true&w=majority&appName=todo-cluster"
const client = new MongoClient(uri);

// Connect to MongoDB
async function connectToMongo() {
    try {
        await client.connect();
        console.log('Connected to MongoDB');
    } catch (error) {
        console.error('Could not connect to MongoDB', error);
    }
}

connectToMongo();

app.get('/', async (req, res) => {
    res.send('Todo App Backend is running!');
});

// API routes
app.get('/todos', async (req, res) => {
    try {
        const collection = client.db('todoapp').collection('todos');
        const todos = await collection.find({}).toArray();
        res.json(todos);
    } catch (error) {
        console.error('Error fetching todos:', error);
        res.status(500).json({ error: 'Failed to fetch todos' });
    }
});

app.post('/todos', async (req, res) => {
    try {
        const collection = client.db('todoapp').collection('todos');
        const todo = {
            text: req.body.text,
            completed: req.body.completed || false,
            createdAt: new Date()
        };
        const result = await collection.insertOne(todo);
        res.status(201).json({ ...todo, _id: result.insertedId });
    } catch (error) {
        console.error('Error creating todo:', error);
        res.status(500).json({ error: 'Failed to create todo' });
    }
});

app.put('/todos/:id', async (req, res) => {
    try {
        const collection = client.db('todoapp').collection('todos');
        const { id } = req.params;
        
        // Validate ID format
        if (!ObjectId.isValid(id)) {
            return res.status(400).json({ error: 'Invalid todo ID' });
        }

        const result = await collection.updateOne(
            { _id: new ObjectId(id) },
            { $set: req.body }
        );

        if (result.matchedCount === 0) {
            return res.status(404).json({ error: 'Todo not found' });
        }

        // Return the updated todo
        const updatedTodo = await collection.findOne({ _id: new ObjectId(id) });
        res.json(updatedTodo);
    } catch (error) {
        console.error('Error updating todo:', error);
        res.status(500).json({ error: 'Failed to update todo' });
    }
});

app.delete('/todos/:id', async (req, res) => {
    try {
        const collection = client.db('todoapp').collection('todos');
        const { id } = req.params;
        
        // Validate ID format
        if (!ObjectId.isValid(id)) {
            return res.status(400).json({ error: 'Invalid todo ID' });
        }

        const result = await collection.deleteOne({ _id: new ObjectId(id) });

        if (result.deletedCount === 0) {
            return res.status(404).json({ error: 'Todo not found' });
        }

        res.status(204).send();
    } catch (error) {
        console.error('Error deleting todo:', error);
        res.status(500).json({ error: 'Failed to delete todo' });
    }
});

app.listen(port, () => {
    console.log(`Backend server listening at http://localhost:${port}`);
});