import { AdminHeader } from "@/components/admin/AdminHeader";

// The signed-in part of the admin. Each page checks the session itself (with
// requireAdmin), because a layout's check doesn't cover every request.

export default function PanelLayout({ children }: LayoutProps<"/admin">) {
  return (
    <>
      <AdminHeader />
      <main className="mx-auto w-full max-w-[900px] px-5 pt-8 pb-0 sm:pt-10">{children}</main>
    </>
  );
}
