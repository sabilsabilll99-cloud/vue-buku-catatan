export interface Env {
  DB: D1Database
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url)

    if (url.pathname === '/api/catatan' && request.method === 'GET') {
      const { results } = await env.DB.prepare(
        'SELECT * FROM catatan ORDER BY id DESC'
      ).all()
      return Response.json(results)
    }

    if (url.pathname === '/api/catatan' && request.method === 'POST') {
      const { judul, kategori, isi } = (await request.json()) as {
        judul: string
        kategori: string
        isi: string
      }
      if (!judul || !isi) {
        return Response.json({ error: 'Judul dan isi wajib diisi' }, { status: 400 })
      }
      await env.DB.prepare(
        'INSERT INTO catatan (judul, kategori, isi) VALUES (?, ?, ?)'
      )
        .bind(judul, kategori || 'Umum', isi)
        .run()
      return Response.json({ success: true })
    }

    if (url.pathname.startsWith('/api/catatan/') && request.method === 'DELETE') {
      const id = url.pathname.split('/').pop()
      await env.DB.prepare('DELETE FROM catatan WHERE id = ?').bind(id).run()
      return Response.json({ success: true })
    }

    return new Response(null, { status: 404 })
  },
} satisfies ExportedHandler<Env>
