"use client";

import Image from "next/image";

const GoogleLoginButton = () => {
  return (
    <button type="button" className="w-full flex items-center justify-center gap-3 px-4 py-3 border border-gray-300 rounded-4xl hover:bg-gray-50 transition-all font-medium text-gray-700 shadow-sm">
      <Image src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="Google Logo" width={20} height={20} unoptimized />
      Google
    </button>
  );
};

export default GoogleLoginButton;
