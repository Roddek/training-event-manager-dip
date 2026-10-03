import axios from "axios";
import Constants from 'expo-constants';
import { Platform } from 'react-native';
import { useCallback, useEffect, useState } from "react";

const configuredBaseUrl = Constants.expoConfig?.extra?.BACKEND_BASE_URL;
const expoHost = Constants.expoConfig?.hostUri?.split(':')[0];
const BASE_URL =
   Platform.OS === 'web' || !expoHost
      ? configuredBaseUrl
      : `${Constants.expoConfig?.extra?.BACKEND_BASE_URL?.replace('localhost', expoHost)}`;
export const AXIOS_METHODS = {
   'GET': 'GET',
   'POST': 'POST',
   'PUT': 'PUT',
   'PATCH': 'PATCH',
   'DELETE': 'DELETE'
}

let authToken = false

export function setApiToken(newToken) {
   authToken = newToken
}

export function doApiCall(method, uri, onSuccess, onFailure = false, data = undefined, contentType = 'application/json') {
   console.log(`Making API call: ${method} ${BASE_URL}${uri}`);
   
   axios({
      method,
      url: `${BASE_URL}${uri}`,
      data,
      headers: authToken !== false ? { 'Authorization': `Bearer ${authToken}`, 'Content-Type': contentType } : {'Content-Type': contentType}
   }).then(res => {
      onSuccess(res.data)
   }).catch(err => {
      console.log(err);
      
      if (onFailure === false) {
         return
      }
      const fallbackMessage = err?.message || 'Request failed'
      onFailure(err?.response?.data?.message || fallbackMessage)
   })
}

export function useApi(method, uri, postData = undefined, deps = []) {
   
   const [data, setData] = useState(false)
   const [loading, setLoading] = useState(true)
   const [error, setError] = useState(false)
   console.log("useApi called with: ", { method, uri, postData, deps });
   const apiCallCallback = useCallback((apiPostData) => {
      console.log("asd"); 
      
      setLoading(true)
      doApiCall(method, uri, (responseData) => {         
         setData(responseData)
         setError(false)
         setLoading(false)
      }, (errorMessage) => {
         setError(errorMessage)
         setData(false)
         setLoading(false)
      }, apiPostData)
   }, [method, uri])

   useEffect(() => {
      apiCallCallback(postData)
   }, [apiCallCallback, JSON.stringify(postData), ...deps]);

   return [data, loading, error, apiCallCallback]
}