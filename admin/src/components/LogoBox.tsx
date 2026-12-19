'use client'

import Image from 'next/image'
import Link from 'next/link'
import logo from '@/assets/images/logo.webp'

const LogoBox = () => {
  const renderLogo = () => (
    <>
      <Image src={logo} width={32} height={32} className="logo-sm" alt="Logo" unoptimized style={{ objectFit: 'contain' }} />

      <Image src={logo} width={150} height={50} className="logo-lg" alt="Logo" unoptimized style={{ objectFit: 'contain' }} />
    </>
  )

  return (
    <div className="logo-box">
      {/* DARK LOGO */}
      <Link href="/dashboard" className="logo-dark">
        {renderLogo()}
      </Link>

      {/* LIGHT LOGO */}
      <Link href="/dashboard" className="logo-light">
        {renderLogo()}
      </Link>
    </div>
  )
}

export default LogoBox
