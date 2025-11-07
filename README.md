## 🌰 Chestnut Connect

Chestnut Connect is a sleek and modern real-time chat web app designed to make communication fast, secure, and user-friendly.
It lets users connect with anyone instantly through private or group chats, all within a clean and responsive interface.

## ✨ Features

⚡ Real-time Messaging – Send and receive messages instantly.

💬 One-on-One & Group Chats – Stay connected with friends, teams, or communities.

👤 Smart Chat Sidebar – Automatically shows the person you’re chatting with.

🔔 Unread Message Indicators – Never miss important updates.

🟢 Online Status – Know when someone’s active.

🔎 Search Conversations – Quickly find users or chat history.

🎨 Beautiful UI – Built with Tailwind CSS and Next.js for speed and elegance.

📱 Fully Responsive – Works smoothly on desktop and mobile.

🛠️ Tech Stack

Frontend: Next.js (React)

Styling: Tailwind CSS

Backend: Node.js + Express

Database: MongoDB

Authentication: NextAuth (OAuth + Email/Password)

Real-time Updates: WebSockets / Socket.io

📦 Installation
# Clone the repository
git clone https://github.com/yourusername/chestnut-connect.git

# Move into the project folder
cd chestnut-connect

# Install dependencies
npm install

# Start the development server
npm run dev

🔧 Configuration

Before running the project, create a .env.local file in the root directory and add:

MONGODB_URI=your_mongodb_connection_string
NEXTAUTH_SECRET=your_secret_key
NEXTAUTH_URL=http://localhost:3000

🧠 How It Works

Users can create accounts or log in via OAuth.

Each chat contains two or more participants.

The sidebar automatically displays the name and avatar of the other user in each conversation.

Chats update in real time as messages are sent or received.

Data is securely stored in MongoDB.

📷 Preview

(Add a screenshot or short demo GIF here)

🤝 Contributing

Contributions, feedback, and feature requests are welcome!

Fork this repository.

Create a new branch for your feature.

Submit a pull request with clear commit messages.

📄 License

This project is licensed under the MIT License – free to use, modify, and distribute.

🌟 Support

If you like this project, consider giving it a ⭐ on GitHub to support further development!