import LoginUI from "@/Components/loginUI"
import { getServerSession } from "next-auth"
import { getAuthOptions } from "@/lib/authOptions"
import { redirect } from "next/navigation"

const Page = async () => {
    const options = await getAuthOptions();
    const session = await getServerSession(options);
    if (session) {
        redirect('/chats');
    } else{
        return <LoginUI />;
    }
}

export default Page;
