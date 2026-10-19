import React, { useCallback, useContext, useState } from "react";
import { EventDetailsModal } from "@/shared/components/modals/EventDetailsModal";
import { AddEventModal } from "@/shared/components/modals/AddEventModal";
import { CalendarModal } from "@/shared/components/modals/CalendarModal";

const ModalContext = React.createContext();
ModalContext.displayName = 'ModalContext';

export const MODALS = {
   NONE: 'NONE',
   EVENT_DETAILS: 'EVENT_DETAILS',
   ADD_EVENT_MODAL: 'ADD_EVENT_MODAL',
   CALENDAR: 'CALENDAR',
};

function Modals() {
    return (
        <ModalContext.Consumer>
            {(context) => {
                const onClose = () => {
                if (context.onCloseExt) {
                    context.onCloseExt();
                }
                context.showModal(MODALS.NONE);
                };
                if(typeof context !== 'undefined') {
                    switch (context.currentModal) {
                        case MODALS.EVENT_DETAILS:
                            return <EventDetailsModal onClose={onClose} data={context.data} />;
                        case MODALS.ADD_EVENT_MODAL:
                            return <AddEventModal onClose={onClose} data={context.data} />;
                        case MODALS.CALENDAR:
                            return <CalendarModal onClose={onClose} data={context.data} />;
                        case MODALS.NONE:
                        default:
                            return null;
                    }
                }
            }}
        </ModalContext.Consumer>
    );
}

export function ModalContextProvider({ children }) {
   const [currentModal, setCurrentModal] = useState(MODALS.NONE);
   const [data, setData] = useState({});
   const [onCloseExt, setOnCloseExt] = useState(null);
   const [onConfirm, setOnConfirm] = useState(null)

   const showModal = useCallback(
      (newModal, data, onCloseExt, onConfirm) => {
         setCurrentModal(newModal)
         setData(data)
         setOnCloseExt(()=>onCloseExt)
         setOnConfirm(onConfirm)
      }, [setCurrentModal]
   );

   return (
      <ModalContext.Provider value={{ currentModal, showModal, data, onConfirm, onCloseExt }}>
         {children}
         <Modals />
      </ModalContext.Provider>
   );
}

export function useModals() {
   return useContext(ModalContext);
}