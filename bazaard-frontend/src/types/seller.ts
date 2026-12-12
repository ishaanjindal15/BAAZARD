export interface SellerProfile {
  phone?: string
  companyName?: string
  location?: string
  bio?: string
  avatar?: string
}

export interface Seller {
  id?: string | number
  _id?: string
  name: string
  email: string
  role?: 'seller' | 'admin'
  profile?: SellerProfile
  createdAt?: string
  updatedAt?: string
}
