# 🎨 AI Image Generator

A modern **MERN Stack AI Image Generator** that transforms text prompts into AI-generated images using **Cloudflare Workers AI**. Users can generate images in real time, explore community creations, search generated images, and download or share their favorite AI artwork through a clean and responsive interface.

---

## 🚀 Features

- 🤖 Generate AI images from text prompts
- ⚡ Powered by Cloudflare Workers AI (Flux Schnell)
- 🎲 Surprise Me feature for random prompt generation
- 🔍 Search generated images instantly
- 🖼️ Community Gallery to browse shared creations
- 🗂️ Editor content library for private drafts and published images
- 👤 Editor profile management
- 📥 Download generated images
- ☁️ Cloudinary integration for image storage
- 🔐 Separate creator and administrator sign-in
- 🛡️ Protected image generation and community posting
- 📱 Fully responsive UI for desktop and mobile
- 🎨 Modern Material UI design
- ⚡ Fast RESTful API built with Express.js
- 🗄️ MongoDB database for storing generated images

---

# 🛠️ Tech Stack

### Frontend
- React.js
- Material UI
- Styled Components
- Axios
- React Router DOM

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- Cloudinary
- dotenv

### AI Service
- **Cloudflare Workers AI**
- **Flux Schnell Image Generation Model**

---

# 📂 Project Structure

```
AI-IMAGE-GENERATOR/
│
├── client/
│   ├── src/
│   ├── public/
│   └── package.json
│
├── server/
│   ├── routes/
│   ├── controllers/
│   ├── models/
│   ├── config/
│   ├── index.js
│   └── package.json
│
└── README.md
```

---

# ⚙️ Installation

## 1. Clone the repository

```bash
git clone https://github.com/your-username/AI-Image-Generator.git
```

```bash
cd AI-Image-Generator
```

---

## 2. Install Frontend Dependencies

```bash
cd client
npm install
```

---

## 3. Install Backend Dependencies

```bash
cd ../server
npm install
```

---

# 🔐 Environment Variables

Create a **.env** file inside the server folder.

```env
MONGODB_URL=your_mongodb_connection_string

CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
CF_API_TOKEN=your_cloudflare_api_token
CF_ACCOUNT_ID=your_cloudflare_account_id
CF_IMAGE_MODEL=@cf/black-forest-labs/flux-1-schnell

# Authentication
AUTH_SECRET=replace_with_a_random_secret_at_least_32_characters_long
ADMIN_SETUP_KEY=use_a_long_private_one_time_setup_key
```

`CF_IMAGE_MODEL` is optional and defaults to `@cf/black-forest-labs/flux-1-schnell`.
In production, `AUTH_SECRET` is required for sign-in and should be a unique, random secret with at least 32 characters. Keep secrets in the server environment and never commit them. The development launcher supplies a local-only signing secret if one isn't configured. Editors can register from the sign-in screen. Register the first administrator using the `ADMIN_SETUP_KEY`; once that admin is saved to MongoDB, further admin registrations are rejected.

Generate two different secrets locally from PowerShell by running this command twice:

```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Put one value in `AUTH_SECRET` and the other in `ADMIN_SETUP_KEY` in `server/.env`. Keep `AUTH_SECRET` configured; after the first administrator registers, you can remove `ADMIN_SETUP_KEY`. For production, configure these in your hosting provider's secret environment settings instead of committing them.

During local development, the client automatically uses the server at `http://localhost:8080`; set `REACT_APP_API_URL` in `client/.env` only if your local server uses a different address. Production builds use the deployed API URL by default.

Run the backend with `npm run dev` to enable the development-only demo accounts shown on the sign-in screen:

| Account | Email | Password |
|---|---|---|
| Admin | `admin@example.com` | `AdminDemo123!` |
| Editor | `editor@example.com` | `EditorDemo123!` |

These demo credentials are rejected unless the backend runs in development mode. They are not available in production.

---

# ▶️ Running the Application

### Start Backend

```bash
cd server
npm run dev
```

For production, start the server with:

```bash
npm start
```

---

### Start Frontend

```bash
cd client
npm start
```

The application will run at

```
http://localhost:3000
```

---

# 🖼️ Cloudflare Workers AI Integration

Images are generated using Cloudflare Workers AI and the Flux Schnell model.

The backend sends the user's prompt to Cloudflare, uploads the generated image to Cloudinary, and saves the persistent image URL with the Editor's draft.

---

# 📌 Workflow

1. User enters a prompt.
2. Frontend sends the prompt to the Express API.
3. Backend sends the prompt to Cloudflare Workers AI.
4. Flux Schnell creates the image.
5. The generated image is displayed.
6. Users can save or share the generated image.
7. Image metadata is stored in MongoDB.
8. Cloudinary manages uploaded images for persistent storage.

---

# 💻 API Endpoints

### Generate Image

```
POST /api/generateImage
```

Request

```json
{
  "prompt": "A cyberpunk city at night"
}
```

Each generation is saved as a private draft in the signed-in account's content library. Editors can regenerate only their own posts; an Admin can regenerate any post by supplying its `postId`.

---

### Get Community Posts

```
GET /api/post
```

---

### Create Post

```
POST /api/post
```

Image generation and creating posts require a signed-in account. Include the issued bearer token as an `Authorization: Bearer <token>` header. Community posts remain publicly readable, and private drafts are excluded.

### Editor content and profile

```
GET /api/post/mine?status=all
GET /api/post/mine?status=drafts
GET /api/post/mine?status=published
PATCH /api/post/:id/publish
PATCH /api/post/:id/draft
PATCH /api/auth/me
```

Editors can filter their own content by status, regenerate an image by updating its prompt, publish drafts to Explore, or return published images to drafts. Status changes require confirmation in the UI and return the updated post. Profile updates can change the display name; changing email or password also requires the current password.

### Admin workspace

```
GET /api/admin/users
PATCH /api/admin/users/:id/block
GET /api/admin/posts?status=all
GET /api/admin/posts?status=drafts
GET /api/admin/posts?status=published
DELETE /api/admin/posts/:id
```

Admin endpoints require an authenticated administrator. User management lists registered Editor accounts and accepts `{ "blocked": true }` or `{ "blocked": false }` to block or unblock one. Blocked accounts are denied on every authenticated API request, including existing sessions. Admin content management can list all posts, regenerate an image by editing its prompt, and delete a post from MongoDB and Cloudinary.

### Register and sign in

```
POST /api/auth/register
POST /api/auth/login
```

Editor registration accepts `name`, `email`, and `password`. The first admin registration also requires `role: "admin"` and the server-only `setupKey`; subsequent admin registrations are rejected. Sign in accepts `email`, `password`, and `role` (`user` or `admin`).

---

# 📸 Screenshots

| Home | Community |
|------|-----------|
| Add screenshots here | Add screenshots here |

---

# 🎯 Future Enhancements

- Password reset
- Favorite Images
- Multiple AI Models
- Image Upscaling
- Prompt Templates
- Dark Mode
- AI Prompt Suggestions

---

# 🤝 Contributing

Contributions are welcome!

1. Fork the repository
2. Create your feature branch

```bash
git checkout -b feature/new-feature
```

3. Commit your changes

```bash
git commit -m "Added new feature"
```

4. Push to the branch

```bash
git push origin feature/new-feature
```

5. Open a Pull Request

---

# 📜 License

This project is licensed under the MIT License.

---

# 👨‍💻 Author

**Dx Jayden**

Developed using the **MERN Stack** with **Cloudflare Workers AI** to create a fast, scalable, and user-friendly AI-powered image generation platform.