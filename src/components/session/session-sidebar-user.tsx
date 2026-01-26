import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { SidebarContent, SidebarFooter } from "../ui/sidebar";
import { useUser } from "../providers/user-provider";
import { useBranch } from "../providers/branch-provider";
import { formatCurrency } from "@/lib/currency";
import { Button } from "../ui/button";
import { HugeiconsIcon } from "@hugeicons/react";
import { Logout01Icon } from "@hugeicons/core-free-icons";
import { signOut } from "@/services/auth";
import { toast } from "sonner";
import { isNative } from "@/lib/native";
import { closeUserSessionClient } from "@/lib/db/client-actions";
import { useNavigate } from "react-router-dom";

export function SessionUser() {
  const { user } = useUser();
  const { branch } = useBranch();
  const navigate = useNavigate();
  const handleLogout = async () => {
    try {
      // En modo Electron, cerrar la sesión de trabajo primero usando la función cliente
      if (typeof window !== 'undefined' && isNative() && user && branch) {
        try {
          const closeResult = await closeUserSessionClient(user.id, branch.id);
          if (!closeResult.success) {
            console.warn('[handleLogout] No se pudo cerrar sesión de trabajo:', closeResult.error);
          }
        } catch (e) {
          console.warn('[handleLogout] Error al cerrar sesión de trabajo:', e);
          // No bloquear el logout si falla el cierre de sesión
        }
      }
      
      // Limpiar localStorage en modo Electron antes de cerrar sesión
      if (typeof window !== 'undefined' && isNative()) {
        try {
          localStorage.removeItem('kapok-session-token');
          localStorage.removeItem('kapok-session-user');
        } catch (e) {
          console.warn('[handleLogout] No se pudo limpiar localStorage:', e);
        }
      }
      
      // Esperar un momento para asegurar que la sesión se cerró antes de signOut
      await new Promise(resolve => setTimeout(resolve, 100));
      
      const result = await signOut();
      if (result?.shouldRedirect && result?.redirectTo) {
        toast.success("Sesión cerrada exitosamente");
        navigate(result.redirectTo, { replace: true });
      } else {
        toast.success("Sesión cerrada exitosamente");
        navigate("/login", { replace: true });
      }
    } catch (error) {
      console.error("Error al cerrar sesión:", error);
      toast.error("Error al cerrar sesión");
      // Limpiar localStorage de todos modos
      if (typeof window !== 'undefined' && isNative()) {
        try {
          localStorage.removeItem('kapok-session-token');
          localStorage.removeItem('kapok-session-user');
        } catch (e) {
          // Ignorar error
        }
      }
      // Intentar redirigir de todos modos
      navigate("/login", { replace: true });
    }
  };


  return (
    <SidebarContent className="flex-1 h-full">
      <div className="flex flex-col items-center justify-center my-12 space-y-6">
        <Avatar className="mx-auto size-44">
          <AvatarImage src="/avatar.png" />
          <AvatarFallback>{user?.name?.charAt(0)}</AvatarFallback>
        </Avatar>
        <div className="flex flex-col items-center justify-center">
          <span className="text-lg font-medium">{user?.name}</span>
          <span className="text-sm text-muted-foreground">{user?.email}</span>
        </div>
      </div>
      <div className="flex flex-col gap-3 px-6">
        <div className="flex justify-between items-center">
          <span className="text-muted-foreground">Nombre</span>
          <span>{user?.name}</span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-muted-foreground">Email</span>
          <span>{user?.email}</span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-muted-foreground">Teléfono</span>
          <span>{user?.phone}</span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-muted-foreground">Bonificaciones</span>
          <span>{user?.benefit ? formatCurrency(user.benefit) : formatCurrency(0)}</span>
        </div>
      </div>
      <SidebarFooter className="mt-auto">
        <Button className="w-full" variant="destructive" onClick={handleLogout}  >
          <HugeiconsIcon icon={Logout01Icon} strokeWidth={2} />
          Cerrar sesión
        </Button>
      </SidebarFooter>
    </SidebarContent>
  );
}