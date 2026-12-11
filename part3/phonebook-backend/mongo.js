const mongoose = require('mongoose')

if (process.argv.length !== 3 && process.argv.length !== 5) {
  console.log('Usage: node mongo.js password [name number]')
  process.exit(1)
}

const password = encodeURIComponent(process.argv[2])
const name = process.argv[3]
const number = process.argv[4]

const url = `mongodb+srv://phonebookuser:${password}@cluster0.6eedo3l.mongodb.net/phonebook?retryWrites=true&w=majority&authSource=admin`


const personSchema = new mongoose.Schema({
  name: String,
  number: String
})

const Person = mongoose.model('Person', personSchema)

const main = async () => {
  try {
    await mongoose.connect(url)


    if (process.argv.length === 3) {
      const persons = await Person.find({})

      console.log('phonebook:')

      persons.forEach(person => {
        console.log(`${person.name} ${person.number}`)
      })
    } else {
      const person = new Person({
        name: name,
        number: number
      })

      await person.save()

      console.log(`added ${name} number ${number} to phonebook`)
    }
  } catch (error) {
    console.error('Database error:', error.message)
    process.exitCode = 1
  } finally {
    await mongoose.connection.close()
  }
}

main()
