'use client'

import React from 'react'
import { useBulkUpload, useModal } from '@payloadcms/ui'
import { useRouter } from 'next/navigation'

export function SkillsBulkUpload() {
  const { drawerSlug, setCollectionSlug, setOnSuccess } = useBulkUpload()
  const { openModal } = useModal()
  const router = useRouter()
  return <button className="skill-secondary" type="button" onClick={() => {
    setCollectionSlug('skills')
    openModal(drawerSlug)
    setOnSuccess(() => router.refresh())
  }}>批量上传</button>
}
