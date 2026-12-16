import { count, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { enquiries } from "@/lib/db/schema";
import { pendingSetup, requireStaff } from "@/lib/auth/guard";
import { can } from "@/lib/auth/roles";
import { Sidebar, type NavItem } from "@/components/admin/Sidebar";
import { SessionExpiry } from "@/components/admin/SessionExpiry";

/*
 * The signed-in console shell. Every page below this layout must still call requireStaff or
 * requirePermission itself (layouts don't re-run on every navigation), and every server action
 * must call assertPermission.
 */
export default async function ConsoleLayout({ children }: LayoutProps<"/admin">) {
  const staff = await requireStaff({ allowSetup: true });
  const setup = pendingSetup(staff);
  const setupRequired = setup.password || setup.twoFactor;

  let newEnquiries = 0;
  if (!setupRequired && can(staff.role, "enquiries.view")) {
    [{ n: newEnquiries }] = await db.select({ n: count() }).from(enquiries).where(eq(enquiries.status, "New"));
  }

  const nav: NavItem[] = setupRequired
    ? []
    : (
        [
          { label: "Dashboard", href: "/admin", icon: "flight_takeoff", code: "01", show: can(staff.role, "dashboard.view") },
          { label: "Enquiries", href: "/admin/enquiries", icon: "mail", code: "02", badge: newEnquiries, show: can(staff.role, "enquiries.view") },
          { label: "Tours", href: "/admin/tours", icon: "route", code: "03", show: can(staff.role, "tours.manage") },
          { label: "Website content", href: "/admin/content", icon: "table_rows", code: "04", show: can(staff.role, "content.manage") },
          { label: "Festivals", href: "/admin/festivals", icon: "calendar_month", code: "10", show: can(staff.role, "content.manage") },
          { label: "Launch", href: "/admin/launch", icon: "flight_takeoff", code: "11", show: can(staff.role, "launch.manage") },
          { label: "Settings", href: "/admin/settings", icon: "tune", code: "05", show: can(staff.role, "settings.manage") },
          { label: "Newsletter", href: "/admin/newsletter", icon: "email", code: "06", show: can(staff.role, "newsletter.view") },
          { label: "Staff", href: "/admin/staff", icon: "groups", code: "07", show: can(staff.role, "staff.manage") },
          { label: "Activity", href: "/admin/activity", icon: "schedule", code: "08", show: can(staff.role, "activity.view") },
          { label: "System", href: "/admin/system", icon: "verified", code: "09", show: can(staff.role, "system.manage") },
        ] satisfies (NavItem & { show: boolean })[]
      )
        .filter((i) => i.show)
        .map(({ show, ...i }) => (void show, i));

  return (
    <div className="flex min-h-dvh flex-col min-[1024px]:flex-row">
      <Sidebar nav={nav} user={{ name: staff.name, email: staff.email, role: staff.role }} setupRequired={setupRequired} />
      <main id="main" className="flex min-w-0 flex-1 flex-col px-4 py-7 min-[700px]:px-8 min-[1024px]:px-10 min-[1024px]:py-10">
        <div className="mx-auto w-full max-w-[1200px]">
          <SessionExpiry expiresAt={staff.sessionExpiresAt.toISOString()} />
          {children}
        </div>
      </main>
    </div>
  );
}
