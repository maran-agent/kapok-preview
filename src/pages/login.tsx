import React from 'react'
import { useNavigate } from 'react-router-dom'
import LoginForm from "@/components/auth/login-form"
import { Button } from "@/components/ui/button"
import { checkBusinessExists } from "@/services/auth-actions"
import { AlertDialog, AlertDialogContent, AlertDialogDescription, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'

export function LoginPage() {
  const navigate = useNavigate()
  const [isChecking, setIsChecking] = React.useState(true)

  React.useEffect(() => {
    async function checkBusiness() {
      try {
        await new Promise(resolve => setTimeout(resolve, 0))

        const result = await checkBusinessExists()
        const businessExists = result?.exists || result?.hasBusiness
        
        if (!businessExists) {
          navigate('/signup', { replace: true })
          return
        }
        
        setIsChecking(false)
      } catch (error: any) {
        console.warn('[LoginRoute] Error checking business:', error?.message || error)
        setIsChecking(false)
      }
    }

    checkBusiness()
  }, [navigate])

  if (isChecking) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh' }}>
        <div>Verificando...</div>
      </div>
    )
  }
  
  return (
    <div className="h-dvh grid grid-cols-2 max-md:grid-cols-1">
      <div className="flex flex-col">
        <header className="w-full px-6 flex items-center justify-between h-16">
          <div className="flex items-center gap-2">
            <img src="/iso-light.svg" className="dark:block hidden" alt="ApeDash Logo" width={25} height={20} />
            <img src="/iso.svg" className="block dark:hidden" alt="ApeDash Logo" width={25} height={20} />
            <span className="font-medium text-lg font-mono">preview</span>
          </div>
          <Dialog>
            <DialogTrigger>
              <Button variant="outline" size="sm">Conoce más</Button>
            </DialogTrigger>
            <DialogContent showCloseButton={false}>
              <DialogHeader>
                <DialogTitle>Conoce más</DialogTitle>
                <DialogDescription>
                  Accede a nuestra página web para conocer más sobre Kapok Preview y Kapok Online.
                </DialogDescription>
              </DialogHeader>
              <div className='flex justify-between items-center'>
                <span>freecloud.pe</span>
                <span>apeinlab.com</span>
              </div>
            </DialogContent>
          </Dialog>
        </header>
        <div className="flex-1 flex items-center justify-center">
          <LoginForm />
        </div>
      </div>
      <img src="/ape.svg" alt="" className="object-cover h-dvh max-md:hidden"/>
    </div>
  )
}
