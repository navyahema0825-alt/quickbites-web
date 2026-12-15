import { useDispatch, useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { addToCart, clearCart, setQty } from '../app/cartSlice'

// Add / change quantity with the "clear cart?" prompt for another restaurant
export default function useCart() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const user = useSelector((s) => s.auth.user)
  const cart = useSelector((s) => s.cart.cart)

  const qtyOf = (itemId) => cart.items.find((l) => l.item === itemId)?.qty || 0

  const add = async (itemId) => {
    if (!user) {
      toast('Please log in to order')
      return navigate('/login', { state: { from: location.pathname } })
    }
    if (user.role !== 'user') return toast.error('Only customers can order food')
    const res = await dispatch(addToCart({ itemId }))
    if (addToCart.rejected.match(res)) {
      if (res.payload?.code === 'DIFFERENT_RESTAURANT') {
        if (window.confirm('Your cart has items from another restaurant. Clear it and add this item?')) {
          await dispatch(clearCart())
          await dispatch(addToCart({ itemId }))
        }
      } else toast.error(res.payload?.message || 'Could not add item')
    }
  }

  const change = async (itemId, qty) => {
    const res = await dispatch(setQty({ itemId, qty }))
    if (setQty.rejected.match(res)) toast.error(res.payload?.message)
  }

  return { cart, qtyOf, add, change }
}
