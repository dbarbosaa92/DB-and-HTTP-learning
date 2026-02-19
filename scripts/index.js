const express = require('express')
const sequelize = require('./database/db')
require('./models/User')
const User = require('./models/User')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')

const app = express() //servidor criado

app.use(express.json()) // permite usar json

//GET para falar que o servidor ta ok
app.get("/", (req, res) => {
  res.send("Servidor OK");
});

//GET para pegar todos os usuarios
app.get('/users', async (req, res) => {
    const users = await User.findAll()
    res.json(users)
})

//GET para pegar usuario especifico
app.get('/users/:id', async (req, res) => {
    const user = await User.findByPk(req.params.id)

    if(!user) {
        return res.status(404).json({erro: 'Usuário não encontrado!'})
    }

    res.json(user)
})

//POST para criar usuarios
app.post('/users', async (req, res) => {
    const { nome, email, senha } = req.body;

    try{
        const senhaHash = await bcrypt.hash(senha, 8)

        const user = await User.create({
            nome,
            email,
            senha: senhaHash
        })

        res.status(201).json({
            id: user.id,
            nome: user.nome,
            email: user.email
        })
    } catch (err) {
        res.status(400).json({ erro: err.message })
    }
})


app.post('/login', async (req, res) => {
    const { email, senha } = req.body
    
    const user = await User.findOne({ where: { email }})

    if (!user) {
        return res.status(401).json({ erro: 'Email ou senha inválidos '})
    }

    const senhaValida = await bcrypt.compare(senha, user.senha)

    if(!senhaValida) {
        return res.status(401).json({ erro: 'Email ou senha inválidos' })
    }

    const token = jwt.sign(
        { id: user.id },
        "SEGREDO_SUPER_SECRETO",
        { expiresIn: '1h' }
    )

    res.json({
        user: {
            id: user.id,
            nome: user.nome,
            email: user.email
        },
        token
    })
})


//PUT para alterar usuarios
app.put('/users/:id', async (req, res) => {
    const user = await User.findByPk(req.params.id)

    if(!user) {
        return res.status(404).json({erro: 'Usuário nao encontrado'})
    }

    await user.update(req.body)
    res.json(user)
})

//DELETE para deletar usuarios
app.delete('/users/:id', async (req,res) => {
    const user = await User.findByPk(req.params.id)

    if(!user){
        return res.status(404).json({erro: 'Usuário nao encontrado'})
    }

    await user.destroy()
    res.json({mensagem: 'Usuário removido com sucesso!'})
} 
)

//sincronizador do banco de dados
sequelize.sync().then(() => {
    console.log('Banco de dados sincronizado')
})


//rodar servidor na porta 3000
app.listen(3000, () => {
    console.log('Servidor rodando na porta 3000')
})

// 1️⃣ Middleware JWT + Postman
// 2️⃣ Corrigir PUT (hash de senha)
// 3️⃣ Validação de dados
// 4️⃣ Separar pastas (MVC)
// 5️⃣ Autorização (quem pode o quê)
// 6️⃣ Deploy