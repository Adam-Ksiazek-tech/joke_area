'use client'

import { useEffect, useState } from 'react'
import { Table, Typography } from 'antd'
import type { ColumnsType, TablePaginationConfig } from 'antd/es/table'

import type { Member, MembersListResponse } from '@/types/members'

const { Title } = Typography

const PAGE_SIZE = 10
const PLAYER_LINK_TEMPLATE = "https://foe.scoredb.io/PL8/Player/{playerId}"

export default function GildiaMemebersList() {
    const [data, setData] = useState<Member[]>([])
    const [loading, setLoading] = useState(false)
    const [page, setPage] = useState(1)
    const [pageSize, setPageSize] = useState(PAGE_SIZE)
    const [total, setTotal] = useState(0)

    const fetchMembers = async (page: number, pageSize: number) => {
        try {
            setLoading(true)

            const offset = (page - 1) * pageSize

            const res = await fetch(
                `${process.env.NEXT_PUBLIC_API_URL}/jokes/members/?limit=${pageSize}&offset=${offset}`,
                { headers: { accept: 'application/json' } }
            )

            if (!res.ok) throw new Error(`HTTP ${res.status}`)

            const json: MembersListResponse = await res.json()
            setData(json.members)
            setTotal(json.total)
            
        } catch (err) {
            console.error('ERROR:', err)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchMembers(page, pageSize)
    }, [page, pageSize])

    const columns: ColumnsType<Member> = [
        { title: 'Rank', dataIndex: 'rank', width: 80 },
        { 
            title: 'Name', 
            dataIndex: 'name',
            render: (name: string, record: Member) => {
                const url = PLAYER_LINK_TEMPLATE.replace("{playerId}", String(record.player_id))
                return <a href={url} target="_blank" rel="noopener noreferrer">{name}</a>
            }
        },
        { title: 'Player ID', dataIndex: 'player_id' },
        { title: 'Score', dataIndex: 'score', render: (v) => v.toLocaleString() },
        { title: 'Won Battles', dataIndex: 'won_battles', render: (v) => v.toLocaleString() },
        { 
            title: 'www-score', 
            dataIndex: 'player_id',
            render: (playerId: number) => {
                const url = PLAYER_LINK_TEMPLATE.replace("{playerId}", String(playerId))
                return <a href={url} target="_blank" rel="noopener noreferrer">View</a>
            }
        },
    ]

    const pagination: TablePaginationConfig = {
        current: page,
        pageSize: pageSize,
        total: total,
        showSizeChanger: true,         // pozwala użytkownikowi zmienić pageSize
        pageSizeOptions: ['10', '25', '50', '100'], // dostępne opcje
        onChange: (newPage, newPageSize) => {
            setPage(newPage)
            setPageSize(newPageSize || PAGE_SIZE)
        },
        showTotal: (total) => `Total ${total} members`,
    }

    return (
        <main style={{ padding: 24 }}>
            <Title level={3}>Members | List</Title>

            <Table
                rowKey="_id"
                columns={columns}
                dataSource={data}
                loading={loading}
                pagination={pagination}
            />
        </main>
    )
}