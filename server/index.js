import path from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'
import express from 'express'

const app = express()
const port = Number(process.env.PORT || process.env.API_PORT || 3001)
const host = process.env.HOST || process.env.API_HOST || '0.0.0.0'
const serverDirectory = path.dirname(fileURLToPath(import.meta.url))
const publicDirectory = path.resolve(serverDirectory, '../dist')

app.use(express.static(publicDirectory))
app.use((request, response, next) => {
  if (request.method === 'GET' && request.accepts('html')) {
    return response.sendFile(path.join(publicDirectory, 'index.html'), (error) => {
      if (error) next(error)
    })
  }
  return response.status(404).json({ error: 'Not found.' })
})

app.use((error, request, response, next) => {
  console.error(error)
  if (response.headersSent) return next(error)
  return response.status(500).send('Unable to serve the Stayza application.')
})

app.listen(port, host, () => {
  console.log(`Stayza is listening on ${host}:${port}`)
})
