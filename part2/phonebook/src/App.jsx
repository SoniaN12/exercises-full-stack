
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

const Filter = (props) => {
  return (
    <div>
      filter shown with: <input
        value={props.filter}
        onChange={props.handleFilterChange}
      />
    </div>
  )
}

const PersonForm = (props) => {
  return (
    <form onSubmit={props.addPerson}>
      <div>
        name: <input
          value={props.newName}
          onChange={props.handleNameChange}
        />
      </div>

      <div>
        number: <input
          value={props.newNumber}
          onChange={props.handleNumberChange}
        />
      </div>

      <div>
        <button type="submit">add</button>
      </div>
    </form>
  )
}

const Persons = (props) => {
  return (
    <div>
      {props.persons.map(person =>
        <p key={person.id}>
          {person.name} {person.number}{' '}

          <button onClick={() => props.deletePerson(person)}>
            delete
          </button>
        </p>
      )}
    </div>
  )
}

const App = () => {
  const [persons, setPersons] = useState([])
  const [newName, setNewName] = useState('')
  const [newNumber, setNewNumber] = useState('')
  const [filter, setFilter] = useState('')
  const [message, setMessage] = useState(null)
  const [messageType, setMessageType] = useState('success')

  const notificationTimer = useRef(null)

  const showNotification = (text, type = 'success') => {
    clearTimeout(notificationTimer.current)

    setMessage(text)
    setMessageType(type)

    notificationTimer.current = setTimeout(() => {
      setMessage(null)
    }, 5000)
  }

  useEffect(() => {
    personService
      .getAll()
      .then(initialPersons => {
        setPersons(initialPersons)
      })
      .catch(error => {
        console.error(error)

        showNotification(
          'Failed to load phonebook contacts',
          'error'
        )
      })

    return () => clearTimeout(notificationTimer.current)
  }, [])

  const handleNameChange = (event) => {
    setNewName(event.target.value)
  }

  const handleNumberChange = (event) => {
    setNewNumber(event.target.value)
  }

  const handleFilterChange = (event) => {
    setFilter(event.target.value)
  }

  const addPerson = (event) => {
    event.preventDefault()

    const existingPerson = persons.find(
      person => person.name === newName
    )

    if (existingPerson) {
      const confirmed = window.confirm(
        `${newName} is already added to phonebook, replace the old number with a new one?`
      )

      if (confirmed) {
        const updatedPerson = {
          ...existingPerson,
          number: newNumber
        }

        personService
          .update(existingPerson.id, updatedPerson)
          .then(returnedPerson => {
            setPersons(currentPersons =>
              currentPersons.map(person =>
                person.id !== existingPerson.id
                  ? person
                  : returnedPerson
              )
            )

            showNotification(
              `Updated ${returnedPerson.name}'s number`,
              'success'
            )

            setNewName('')
            setNewNumber('')
          })
          .catch(error => {
            if (error.response?.status === 404) {
              showNotification(
                `Information of ${existingPerson.name} has already been removed from server`,
                'error'
              )

              setPersons(currentPersons =>
                currentPersons.filter(
                  person => person.id !== existingPerson.id
                )
              )
            } else {
              showNotification(
                `Failed to update ${existingPerson.name}'s number`,
                'error'
              )
            }
          })
      }

      return
    }

    const personObject = {
      name: newName,
      number: newNumber
    }

    personService
      .create(personObject)
      .then(returnedPerson => {
        setPersons(currentPersons =>
          currentPersons.concat(returnedPerson)
        )

        showNotification(
          `Added ${returnedPerson.name}`,
          'success'
        )

        setNewName('')
        setNewNumber('')
      })
      .catch(error => {
        console.error(error)

        showNotification(
          `Failed to add ${personObject.name}`,
          'error'
        )
      })
  }

  const deletePerson = (person) => {
    if (window.confirm(`Delete ${person.name}?`)) {
      personService
        .remove(person.id)
        .then(() => {
          setPersons(currentPersons =>
            currentPersons.filter(p => p.id !== person.id)
          )

          showNotification(
            `Deleted ${person.name}`,
            'success'
          )
        })
        .catch(error => {
          if (error.response?.status === 404) {
            showNotification(
              `Information of ${person.name} has already been removed from server`,
              'error'
            )

            setPersons(currentPersons =>
              currentPersons.filter(p => p.id !== person.id)
            )
          } else {
            showNotification(
              `Failed to delete ${person.name}`,
              'error'
            )
          }
        })
    }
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
        handleFilterChange={handleFilterChange}
      />

      <h3>Add a new</h3>

      <PersonForm
        addPerson={addPerson}
        newName={newName}
        newNumber={newNumber}
        handleNameChange={handleNameChange}
        handleNumberChange={handleNumberChange}
      />

      <h3>Numbers</h3>

      <Persons
        persons={personsToShow}
        deletePerson={deletePerson}
      />
    </div>
  )
}

export default App
