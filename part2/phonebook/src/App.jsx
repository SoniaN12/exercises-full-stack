
import { useState, useEffect, useRef } from 'react'
import personService from './services/persons'

const Notification = ({ message, type }) => {
  if (message === null) {
    return null
  }

  return (
    <div className={type}>
      {message}
    </div>
  )
}

const Filter = ({ filter, handleFilterChange }) => (
  <div>
    filter shown with{' '}
    <input
      value={filter}
      onChange={handleFilterChange}
    />
  </div>
)

const PersonForm = ({
  addPerson,
  newName,
  handleNameChange,
  newNumber,
  handleNumberChange
}) => (
  <form onSubmit={addPerson}>
    <div>
      name:{' '}
      <input
        value={newName}
        onChange={handleNameChange}
      />
    </div>

    <div>
      number:{' '}
      <input
        value={newNumber}
        onChange={handleNumberChange}
      />
    </div>

    <div>
      <button type="submit">add</button>
    </div>
  </form>
)

const Persons = ({ persons, deletePerson }) => (
  <div>
    {persons.map(person => (
      <div key={person.id}>
        {person.name} {person.number}{' '}
        <button onClick={() => deletePerson(person.id)}>
          delete
        </button>
      </div>
    ))}
  </div>
)

const App = () => {
  const [persons, setPersons] = useState([])
  const [newName, setNewName] = useState('')
  const [newNumber, setNewNumber] = useState('')
  const [filter, setFilter] = useState('')
  const [message, setMessage] = useState(null)
  const [messageType, setMessageType] = useState('success')

  const notificationTimer = useRef(null)

  useEffect(() => {
    personService.getAll()
      .then(initialPersons => {
        setPersons(initialPersons)
      })
      .catch(() => {
        showNotification('Failed to load contacts', 'error')
      })

    return () => clearTimeout(notificationTimer.current)
  }, [])

  const showNotification = (text, type = 'success') => {
    clearTimeout(notificationTimer.current)

    setMessage(text)
    setMessageType(type)

    notificationTimer.current = setTimeout(() => {
      setMessage(null)
    }, 5000)
  }

  const clearForm = () => {
    setNewName('')
    setNewNumber('')
  }

  const addPerson = (event) => {
    event.preventDefault()

    const name = newName.trim()
    const number = newNumber.trim()

    if (!name || !number) {
      showNotification(
        'Please enter a name and number',
        'error'
      )
      return
    }

    const existingPerson = persons.find(
      person => person.name.toLowerCase() === name.toLowerCase()
    )

    // Update an existing contact
    if (existingPerson) {
      const confirmed = window.confirm(
        `${existingPerson.name} is already added to the phonebook. Replace the old number with a new one?`
      )

      if (!confirmed) {
        return
      }

      const changedPerson = {
        ...existingPerson,
        number: number
      }

      personService
        .update(existingPerson.id, changedPerson)
        .then(returnedPerson => {
          setPersons(currentPersons =>
            currentPersons.map(person =>
              person.id !== existingPerson.id
                ? person
                : returnedPerson
            )
          )

          showNotification(
            `Updated ${returnedPerson.name}'s number`
          )

          clearForm()
        })
        .catch(error => {
          if (error.response?.status === 404) {
            showNotification(
              `Information of ${existingPerson.name} has already been removed from the server`,
              'error'
            )

            setPersons(currentPersons =>
              currentPersons.filter(
                person => person.id !== existingPerson.id
              )
            )
          } else {
            showNotification(
              error.response?.data?.error ||
              'Failed to update contact',
              'error'
            )
          }
        })

      return
    }

    // Create a new contact
    const personObject = {
      name: name,
      number: number
    }

    personService
      .create(personObject)
      .then(returnedPerson => {
        setPersons(currentPersons =>
          currentPersons.concat(returnedPerson)
        )

        showNotification(`Added ${returnedPerson.name}`)
        clearForm()
      })
      .catch(error => {
        showNotification(
          error.response?.data?.error ||
          'Failed to add contact',
          'error'
        )
      })
  }

  // Delete a contact
  const deletePerson = (id) => {
    const person = persons.find(p => p.id === id)

    if (!person || !window.confirm(`Delete ${person.name}?`)) {
      return
    }

    personService.remove(id)
      .then(() => {
        setPersons(currentPersons =>
          currentPersons.filter(p => p.id !== id)
        )

        showNotification(`Deleted ${person.name}`)
      })
      .catch(error => {
        showNotification(
          error.response?.data?.error ||
          'Failed to delete contact',
          'error'
        )
      })
  }

  const personsToShow = persons.filter(person =>
    person.name.toLowerCase().includes(filter.toLowerCase())
  )

  return (
    <div>
      <h2>Phonebook</h2>

      <Notification
        message={message}
        type={messageType}
      />

      <Filter
        filter={filter}
        handleFilterChange={event =>
          setFilter(event.target.value)
        }
      />

      <h2>Add a new</h2>

      <PersonForm
        addPerson={addPerson}
        newName={newName}
        handleNameChange={event =>
          setNewName(event.target.value)
        }
        newNumber={newNumber}
        handleNumberChange={event =>
          setNewNumber(event.target.value)
        }
      />

      <h2>Numbers</h2>

      <Persons
        persons={personsToShow}
        deletePerson={deletePerson}
      />
    </div>
  )
}

export default App
