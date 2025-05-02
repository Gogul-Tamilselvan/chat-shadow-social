
import { useToast } from "@/hooks/use-toast"
import {
  Toast,
  ToastClose,
  ToastDescription,
  ToastProvider,
  ToastTitle,
  ToastViewport,
} from "@/components/ui/toast"
import { useEffect } from "react"

export function Toaster() {
  const { toasts, dismiss } = useToast()
  
  // Auto dismiss toasts after 5 seconds
  useEffect(() => {
    if (toasts.length > 0) {
      const timeouts = toasts.map(toast => {
        if (!toast.duration || toast.duration > 0) {
          return setTimeout(() => {
            dismiss(toast.id)
          }, toast.duration || 5000)
        }
        return null
      })
      
      return () => {
        timeouts.forEach(timeout => timeout && clearTimeout(timeout))
      }
    }
  }, [toasts, dismiss])

  return (
    <ToastProvider>
      {toasts.map(function ({ id, title, description, action, ...props }) {
        return (
          <Toast key={id} {...props}>
            <div className="grid gap-1">
              {title && <ToastTitle>{title}</ToastTitle>}
              {description && (
                <ToastDescription>{description}</ToastDescription>
              )}
            </div>
            {action}
            <ToastClose />
          </Toast>
        )
      })}
      <ToastViewport />
    </ToastProvider>
  )
}
