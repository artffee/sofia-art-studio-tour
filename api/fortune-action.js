module.exports = function fortuneAction(req, res) {
  res.setHeader('Cache-Control', 'no-store')
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).end()
  }
  if (req.headers['sec-fetch-site'] === 'cross-site') return res.status(403).end()
  const action = req.body?.action
  if (action !== 'draw' && action !== 'download_requested') {
    return res.status(400).end()
  }
  console.info('kuker_fortune ' + action)
  return res.status(204).end()
}
