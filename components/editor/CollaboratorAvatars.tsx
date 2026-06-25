'use client'

import { Avatar } from '@/components/ui/avatar'

export function CollaboratorAvatars({ members }: { members: any[] }) {
  return (
    <div className="flex -space-x-2">
      {members.slice(0, 4).map((member) => (
        <Avatar key={member.user.id} name={member.user.name} color={member.user.color} src={member.user.avatar} className="ring-2 ring-slate-900" />
      ))}
      {members.length > 4 && <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-800 text-xs ring-2 ring-slate-900">+{members.length - 4}</div>}
    </div>
  )
}
