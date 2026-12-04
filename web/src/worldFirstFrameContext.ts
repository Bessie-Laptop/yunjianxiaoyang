import {createContext} from 'react';

export const WorldFirstFrameContext=createContext<(()=>void)|null>(null);
