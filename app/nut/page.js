import React from 'react'
import NutUI from "@/Components/nutUI"
import { getServerSession } from 'next-auth';
import { getAuthOptions } from '@/lib/authOptions';
import { redirect } from 'next/navigation';

const page = async () => {
  const options = await getAuthOptions();
  const session = await getServerSession(options);
  if (!session) {
    redirect('/log-in');
  }

  return (
    <NutUI />
  )
}

export default page
