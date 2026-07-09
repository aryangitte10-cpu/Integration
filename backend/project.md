I am creating a project in nodejs with prisma and postgres. The project is a event website where coaches can create events and attendees can register for them. The techstack is aws serverless and aws cognito with the smallest available aurora db for database (postgres). The project uses nodejs for lambda functions and typescript for the prisma client. 

the schema is in the schema.md file.
we'll be using serverless 4.4.14 framework to deploy the project. 

There will be below api endpoints:

1. /api/events
2. /api/events/{eventId}
3. /api/events/{eventId}/register
4. /api/events/{eventId}/unregister

There will be a search endpoint  /search/events to search  for events based on the following criteria:
1. event location
2. event date
3. event time
4. event category

the /api/events page will be called by homepage and will only show the events that are happening in the next 30 days.   
it can accept the following query params:
1. featured - only return 2-3 events.
2. upcoming - only return events that are happening in the next 30 days. will have pagination.
3. popular - only return events that are popular. will have pagination.

all the endpoints will have rate limiting.

the /api/events/{eventId} endpoint will be called by event page and will return all the details of the event.
the page wlll have search context to get the timeslots for the event.  we should only show timeslots for next three days based on the search context. the context will be the location, date and time.  

the page will then call /api/events/{eventId}/register to register for the event.
the /api/events/{eventId}/register endpoint will be called by the register button on the event page. it will take the timeslot id and the user id and register the user for the event. This endpoint needs user authentication.

the /api/events/{eventId}/unregister endpoint will be called by the unregister button on the event page. it will take the timeslot id and the user id and unregister the user for the event. This endpoint needs user authentication.


The user dashboard will have the following tabs:
1. My Events - list of events the user has registered for. /api/user/events
2. My Profile - user profile page. /api/user/profile   
above endpoints need user authentication.



