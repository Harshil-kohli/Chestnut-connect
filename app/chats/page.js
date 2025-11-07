import React from 'react'
import { getServerSession } from 'next-auth';
import { getAuthOptions } from '@/lib/authOptions';
import { redirect } from 'next/navigation';
import ChatsUI from '@/Components/chatsUI';
import User from "../../models/User"
import mongoose from 'mongoose';

const page = async () => {
  const options = await getAuthOptions();
  const session = await getServerSession(options);
  if (!session) {
    redirect('/log-in');
  }
  await mongoose.connect(process.env.MONGODB_URI);
  const user = await User.findById(session.user.id);
  const plainUser = JSON.parse(JSON.stringify(user));

  if (!user?.nut_id) {
    redirect("/nut");
  } else {
    return (
      <>
        <ChatsUI user={plainUser} />
      </>
    )
  }
};

export default page
