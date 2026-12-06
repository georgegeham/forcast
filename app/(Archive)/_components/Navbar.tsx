import UserAvatar from "./UserAvatar";
import { getCurrentUser } from "@/lib/auth/hooks/getCurrentUserInfo";
import Logo from "./Logo";
import NavLink from "./NavLink";
import NotificationBell from "./NotificationBell";
import { redirect } from "next/navigation";
const Navbar = async () => {
  const user = await getCurrentUser();
  if (user === null) redirect("/signin");
  // if (user?.completedProfile === false) {
  //   return null;
  // }
  return (
    <div className="h-nav w-full bg-background">
      <nav className="container max-sm:px-4 mx-auto flex h-full items-center justify-between overflow-hidden">
        <div className="flex items-center justify-center relative h-14 w-14 cursor-pointer hover:opacity-40">
          <Logo />
        </div>
        <div className="flex items-center gap-4">
          <NavLink href="/plays">Plays</NavLink>
          <NavLink href="/actors">Actors</NavLink>
          <NavLink href="/events">Events</NavLink>
        </div>
        <div className="flex items-center gap-2">
          <NotificationBell />
          <UserAvatar user={user || null} />
        </div>
      </nav>
    </div>
  );
};

export default Navbar;
