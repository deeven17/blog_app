const express = require('express');
const multer = require('multer');
const path = require('path');
const app = express();

let posts = [];

app.set('view engine', 'ejs');
app.use(express.static('public'));
app.use(express.urlencoded({ extended: true }));

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'public/uploads'),
  filename: (req, file, cb) => cb(null, Date.now() + path.extname(file.originalname))
});
const upload = multer({
  storage: storage,
  limits: { fileSize: 1 * 1024 * 1024 } // 1MB limit
}).single('image');

app.get('/', (req, res) => {
  res.render('index', { posts: posts, error: null });
});

app.post('/create', (req, res) => {
  upload(req, res, (err) => {
    if (err instanceof multer.MulterError && err.code === 'LIMIT_FILE_SIZE') {
      return res.render('index', { posts: posts, error: 'Image too large! Max size is 1MB.' });
    }
    const { title, body } = req.body;
    const post = {
      id: Date.now(),
      title: title,
      body: body,
      image: req.file ? `/uploads/${req.file.filename}` : null
    };
    posts.push(post);
    res.redirect('/');
  });
});

app.get('/edit/:id', (req, res) => {
  const post = posts.find(p => p.id == req.params.id);
  if (!post) return res.status(404).send('Post not found');
  res.render('edit', { post: post, error: null });
});

app.post('/edit/:id', (req, res) => {
  upload(req, res, (err) => {
    const post = posts.find(p => p.id == req.params.id);
    if (!post) return res.status(404).send('Post not found');
    if (err instanceof multer.MulterError && err.code === 'LIMIT_FILE_SIZE') {
      return res.render('edit', { post: post, error: 'Image too large! Max size is 1MB.' });
    }
    const { title, body } = req.body;
    const postIndex = posts.findIndex(p => p.id == req.params.id);
    posts[postIndex] = {
      id: Number(req.params.id),
      title: title,
      body: body,
      image: req.file ? `/uploads/${req.file.filename}` : posts[postIndex].image
    };
    res.redirect('/');
  });
});

app.post('/delete/:id', (req, res) => {
  const initialLength = posts.length;
  posts = posts.filter(p => p.id != req.params.id);
  if (posts.length === initialLength) return res.status(404).send('Post not found');
  res.redirect('/');
});

app.listen(3001, () => {
  console.log('Server running on http://localhost:3001');
});