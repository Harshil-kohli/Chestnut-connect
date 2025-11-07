// server-only: build the NextAuth options lazily to avoid bundling server-only
// modules (mongoose, models, node-only provider code) into client bundles.
export async function getAuthOptions() {
  const { default: GoogleProvider } = await import("next-auth/providers/google");
  const { default: GitHubProvider } = await import("next-auth/providers/github");
  const { default: CredentialsProvider } = await import("next-auth/providers/credentials");

  return {
    providers: [
      GoogleProvider({
        clientId: process.env.GOOGLE_ID ?? "",
        clientSecret: process.env.GOOGLE_SECRET ?? "",
      }),
      GitHubProvider({
        clientId: process.env.GITHUB_ID ?? "",
        clientSecret: process.env.GITHUB_SECRET ?? "",
      }),
      CredentialsProvider({
        name: "Credentials",
        credentials: {
          email: { label: "Email", type: "text" },
          password: { label: "Password", type: "password" },
        },
        async authorize(credentials) {
          const { default: mongoose } = await import('mongoose');
          const User = (await import('../models/User')).default;
          const { default: bcrypt } = await import('bcryptjs');

          await mongoose.connect(process.env.MONGODB_URI);
          const user = await User.findOne({ email: credentials.email });
          if (!user) return null;
          if (!user.password) return null;

          const pw = user.password;
          let isValid = false;
          if (typeof pw === "string" && pw.startsWith("$2")) {
            isValid = await bcrypt.compare(credentials.password, pw);
          } else {
            isValid = credentials.password === pw;
          }
          if (!isValid) return null;
          return { id: user._id.toString(), email: user.email, name: user.name, image: null, nut_id: user.nut_id };
        },
      }),
    ],

    callbacks: {
      // ensure DB user exists for OAuth and attach id to user object
      async signIn({ user, account, profile }) {
        const { default: mongoose } = await import('mongoose');
        const User = (await import('../models/User')).default;

        await mongoose.connect(process.env.MONGODB_URI);

        if (account?.provider === "google" || account?.provider === "github") {
          let currentUser = await User.findOne({ email: user.email });
          if (!currentUser) {
            currentUser = await User.create({
              name: profile?.name || user.name,
              email: user.email,
              provider: account.provider,
              image: profile?.picture || user.image,
              password: null,
              nut_id: null,
              emailVerified: new Date(),
            });
          }
          user.id = currentUser._id.toString();
        }

        return true;
      },

      async jwt({ token, user }) {
        if (user) {
          token.id = user.id || user._id?.toString();
          token.nut_id = user.nut_id || null;
        }
        return token;
      },

      async session({ session, token }) {
        if (!session.user) session.user = {};
        session.user.id = token.id;
        session.user.image = session.user.image || token.image;
        session.user.nut_id = token.nut_id || null;
        return session;
      },
    },

    secret: process.env.NEXTAUTH_SECRET,
    pages: {
      signIn: "/sign-up",
      error: "/auth/error",
    },
  };
}

