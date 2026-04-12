'use client';

import React from 'react';
import Image from 'next/image';
import { LayoutGrid } from 'lucide-react';
import { cn } from '@/lib/utils';
import { HeroRole } from '@/types/draft';

interface RoleIconProps {
  role: HeroRole | 'All';
  className?: string;
}

export const RoleIcon: React.FC<RoleIconProps> = ({ role, className }) => {
  if (role === 'All') {
    return (
      <div className={cn("relative flex items-center justify-center transition-all duration-300", className)}>
        <LayoutGrid className="w-full h-full text-inherit" />
      </div>
    );
  }

  // Capitalize first letter to match file naming convention [Role]_Icon.webp
  const roleName = role.charAt(0).toUpperCase() + role.slice(1);
  const iconPath = `/icons/roles/${roleName}_Icon.webp`;

  return (
    <div className={cn("relative flex items-center justify-center overflow-hidden transition-all duration-300", className)}>
      <Image
        src={iconPath}
        alt={`${role} Icon`}
        fill
        sizes="32px"
        className="object-contain"
        priority
      />
    </div>
  );
};
