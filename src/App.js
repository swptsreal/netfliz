import AppContextProvider from './context/appContext'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { BASE_HOME } from './config/Url'
import Error403 from './common/error/Error403'
import './App.scss'
import SettingRouter from './components/setting/Router'
import AuthedContextProvider from './context/authedContext'
import Page403 from './common/error/Page403'
import ManagementRouter from './router/management/router'
import BrowseContent from './components/browse/home/content'
import BrowseSearch from './components/browse/search'
import React from 'react'
import TempRoot from './TempRoot'
import TempLogin from './components/login/temp'
import TempProfile from './components/profile/temp'
import TempSignUp from './components/signup/temp'
import NotFound from './common/NotFound'
import Browse from './components/browse/home'
import GlobalPlayer from './components/player/v3'

function App() {
    return (
        <AuthedContextProvider>
            <AppContextProvider>
                <BrowserRouter>
                    <Routes>
                        <Route path="/*" element={<TempRoot />}>
                            <Route
                                path="setting/*"
                                element={<SettingRouter />}
                            />
                            <Route path="forbidden" element={<Error403 />} />
                        </Route>
                        <Route path="login" element={<TempLogin />} />
                        <Route path="profile" element={<TempProfile />} />
                        <Route path="signup" element={<TempSignUp />} />
                        <Route path="browse" element={<Browse />}>
                            <Route index element={<BrowseContent />} />
                            <Route path="search" element={<BrowseSearch />} />
                            <Route
                                path="movie/:id"
                                element={<BrowseContent />}
                            />
                        </Route>
                        <Route
                            path="management/*"
                            element={<ManagementRouter />}
                        />
                        <Route
                            path="403"
                            element={<Page403 href={BASE_HOME} />}
                        />
                        <Route path="*" element={<NotFound />} />
                    </Routes>
                    <GlobalPlayer />
                </BrowserRouter>
            </AppContextProvider>
        </AuthedContextProvider>
    )
}

export default App
