const express = require('express');
const cors = require('cors');
const { MongoClient, ServerApiVersion } = require('mongodb');
require('dotenv').config();

const app = express();
const port = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB Connection
const uri = `mongodb+srv://${process.env.mongodbname}:${process.env.Mongodbpass}@tamim5.kdnsuo2.mongodb.net/?appName=tamim5`;

const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  }
});

async function run() {
  try {
    await client.connect();
    console.log("Connected to MongoDB!");

    const db = client.db("eduportal");
    
    // Collections
    const usersCollection = db.collection("users");
    const postsCollection = db.collection("posts");
    const categoriesCollection = db.collection("categories");

    // Routes
    app.get('/', (req, res) => {
      res.send('EduPortal Server Running');
    });

    // Get all posts
    app.get('/posts', async (req, res) => {
      const posts = await postsCollection.find().toArray();
      res.send(posts);
    });

    // Get single post by ID
    app.get('/posts/:id', async (req, res) => {
      const id = req.params.id;
      const { ObjectId } = require('mongodb');
      const post = await postsCollection.findOne({ _id: new ObjectId(id) });
      if (!post) {
        return res.status(404).send({ message: 'Post not found' });
      }
      res.send(post);
    });

    // Like a post
    app.put('/posts/:id/like', async (req, res) => {
      const id = req.params.id;
      const { ObjectId } = require('mongodb');
      const result = await postsCollection.updateOne(
        { _id: new ObjectId(id) },
        { $inc: { likes: 1 } }
      );
      res.send(result);
    });

    // Share a post
    app.put('/posts/:id/share', async (req, res) => {
      const id = req.params.id;
      const { ObjectId } = require('mongodb');
      const result = await postsCollection.updateOne(
        { _id: new ObjectId(id) },
        { $inc: { shares: 1 } }
      );
      res.send(result);
    });

    // Update post
    app.put('/posts/:id', async (req, res) => {
      const id = req.params.id;
      const post = req.body;
      const { ObjectId } = require('mongodb');
      const result = await postsCollection.updateOne(
        { _id: new ObjectId(id) },
        { $set: post }
      );
      res.send(result);
    });

    // Delete post
    app.delete('/posts/:id', async (req, res) => {
      const id = req.params.id;
      const { ObjectId } = require('mongodb');
      const result = await postsCollection.deleteOne({ _id: new ObjectId(id) });
      res.send(result);
    });

    // Get all categories
    app.get('/categories', async (req, res) => {
      const categories = await categoriesCollection.find().toArray();
      res.send(categories);
    });

    // Register user
    app.post('/register', async (req, res) => {
      const { name, email, password, role } = req.body;
      const existingUser = await usersCollection.findOne({ email });
      if (existingUser) {
        return res.status(400).send({ message: 'User already exists' });
      }
      const user = { name, email, password, role: role || 'user', createdAt: new Date() };
      const result = await usersCollection.insertOne(user);
      res.send({ success: true, userId: result.insertedId });
    });

    // Login user
    app.post('/login', async (req, res) => {
      const { email, password } = req.body;
      const user = await usersCollection.findOne({ email, password });
      if (!user) {
        return res.status(401).send({ message: 'Invalid credentials' });
      }
      res.send({ success: true, user: { id: user._id, name: user.name, email: user.email, role: user.role } });
    });

    // Get all users
    app.get('/users', async (req, res) => {
      const users = await usersCollection.find().toArray();
      res.send(users);
    });

    // Update user role
    app.put('/users/:id/role', async (req, res) => {
      const id = req.params.id;
      const { role } = req.body;
      const { ObjectId } = require('mongodb');
      const result = await usersCollection.updateOne(
        { _id: new ObjectId(id) },
        { $set: { role } }
      );
      res.send(result);
    });

    // Delete user
    app.delete('/users/:id', async (req, res) => {
      const id = req.params.id;
      const { ObjectId } = require('mongodb');
      const result = await usersCollection.deleteOne({ _id: new ObjectId(id) });
      res.send(result);
    });

    // Comments routes
    const commentsCollection = db.collection('comments');

    // Get all comments
    app.get('/comments', async (req, res) => {
      const comments = await commentsCollection.find().toArray();
      res.send(comments);
    });

    // Get comments by post
    app.get('/comments/:postId', async (req, res) => {
      const postId = req.params.postId;
      const comments = await commentsCollection.find({ postId }).toArray();
      res.send(comments);
    });

    // Add comment
    app.post('/comments', async (req, res) => {
      const comment = { ...req.body, createdAt: new Date() };
      const result = await commentsCollection.insertOne(comment);
      res.send(result);
    });

    // Delete comment
    app.delete('/comments/:id', async (req, res) => {
      const id = req.params.id;
      const { ObjectId } = require('mongodb');
      const result = await commentsCollection.deleteOne({ _id: new ObjectId(id) });
      res.send(result);
    });

    // Get stats
    app.get('/stats', async (req, res) => {
      const totalPosts = await postsCollection.countDocuments();
      const totalUsers = await usersCollection.countDocuments();
      const totalComments = await commentsCollection.countDocuments();
      const totalCategories = await categoriesCollection.countDocuments();
      res.send({ totalPosts, totalUsers, totalComments, totalCategories });
    });

  } catch (error) {
    console.error(error);
  }
}

run().catch(console.dir);

app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});
